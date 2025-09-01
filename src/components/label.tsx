import * as React from "react";
import { cn } from "../lib/utils"; // si usás tailwind con utilidades

const Label = React.forwardRef<
  HTMLLabelElement,
  React.LabelHTMLAttributes<HTMLLabelElement>
>(({ className, ...props }, ref) => (
  <label
    ref={ref}
    className={cn("text-sm font-medium leading-none", className)}
    {...props}
  />
));

Label.displayName = "Label";

export { Label };
