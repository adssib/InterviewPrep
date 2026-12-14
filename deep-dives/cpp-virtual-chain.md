---
title: How does a C++ virtual call work?
type: chain
topic: c-cpp
tags: cpp, oop, polymorphism, memory
---

## Question

You have `Base *b = new Derived(); b->speak();` where `speak` is virtual. How does the program know to call `Derived::speak`?

## Short answer

Through the vtable. The compiler builds one table of function pointers for each class that has virtual functions. Every object of such a class holds a hidden pointer, the vptr, to its class's table. The constructor sets it. A virtual call reads the vptr from the object, picks the slot for `speak`, and calls the address stored there. Because the object is really a `Derived`, its vptr points to `Derived`'s table, so `Derived::speak` runs. This is dynamic dispatch: the function is chosen at run time from the object's real type, not from the pointer's type.

## Diagram

```
b ──► [ vptr | Derived's fields ]
         │
         ▼
   Derived vtable
   ┌──────────────────────┐
   │ ~Derived()           │
   │ Derived::speak()     │  ◄── b->speak() calls this slot
   │ Base::other()        │  (not overridden, so it points to Base's)
   └──────────────────────┘
```

## Follow-ups

### What does a virtual call cost?

One extra pointer per object, and per call one load of the vptr plus one indirect jump. The larger cost is that the compiler usually cannot inline the call. It matters in very hot loops, and is negligible elsewhere.

### What if `speak` is not virtual?

The call is resolved at compile time from the pointer's type, so `Base::speak` runs even though the object is a `Derived`. This is static dispatch.

### Why must the base class destructor be virtual?

`delete b` through a `Base *` calls the destructor. If it is not virtual, only `~Base` runs, `Derived`'s members are never cleaned up, and it is undefined behavior. If it is virtual, `~Derived` runs first and then `~Base`.

### What happens if you call a virtual function from a constructor?

You get the version of the class whose constructor is running, not the derived override. While `Base`'s constructor runs, the object is still a `Base` and its vptr points to `Base`'s table. The `Derived` part does not exist yet.

### What is a pure virtual function?

One declared with `= 0`. It has no implementation in that class, the class becomes abstract and cannot be instantiated, and every concrete subclass must override it. A class with only pure virtual functions is how C++ writes an interface.

### What does `override` do?

It asks the compiler to check that the function really overrides a virtual function in the base. Without it, a small mistake in the signature silently creates a new function instead. `final` stops further overriding.

### What is object slicing?

Copying a `Derived` into a `Base` by value: `Base b = derived;`. Only the `Base` part is copied and the object is now a plain `Base`, so the virtual call goes to `Base`. Polymorphism needs a pointer or a reference.

### How is this different from Java?

In Java every non-static, non-final, non-private method is virtual by default. In C++ you opt in with `virtual`, because C++ does not make you pay for what you do not use.

### How does the diamond problem relate?

If `D` inherits from `B` and `C`, which both inherit from `A`, then `D` holds two copies of `A` and a call to an `A` member is ambiguous. Virtual inheritance (`class B : virtual public A`) makes them share one `A`.

## Listen for

- vtable per class, vptr per object
- Decided at run time from the real type
- Virtual destructor
- Cost: an indirection and lost inlining
- `override`, pure virtual, slicing

## Pitfalls

- Saying each object has its own vtable. The table is per class; the object holds only a pointer.
- Forgetting the virtual destructor.
- Expecting a derived override to run from a base constructor.
