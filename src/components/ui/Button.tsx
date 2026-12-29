"use client"; // renders a native <button> and accepts event handlers — always an interactivity leaf

import { ButtonHTMLAttributes, forwardRef } from "react";
import { buttonClasses, ButtonStyleOptions } from "@/components/ui/button-classes";

interface ButtonProps
  extends ButtonHTMLAttributes<HTMLButtonElement>,
    ButtonStyleOptions {}

// forwardRef so parents can grab the underlying <button> DOM node
// (needed for focus management in forms and dialogs).
export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ variant, size, type = "button", className, ...rest }, ref) => {
    return (
      <button
        ref={ref}
        type={type}
        className={buttonClasses({ variant, size, className })}
        {...rest}
      />
    );
  }
);

Button.displayName = "Button";
