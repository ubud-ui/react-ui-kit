# Toast (Sonner)

Toast notifications based on [sonner](https://sonner.emilkowal.ski/) with ui-kit styling & icons.

## Setup

Mount `Toaster` **once** at the application root — the ui-kit `Toaster` already ships consistent styling and success/error/warning/info icons:

```tsx
import { Toaster } from "@ubud-ui/react-ui-kit";

const App = () => (
  <>
    <MyRoutes />
    <Toaster />
  </>
);
```

## Usage

Call `toast` from anywhere — import it directly from `"sonner"`:

```tsx
import { toast } from "sonner";

toast.success("Success!", { description: "Data has been saved." });
toast.error("Failed!", { description: "A server error occurred." });
toast.warning("Heads up", { description: "Your session is about to expire." });
toast.info("Info", { description: "An informational toast example." });
```

## Notes

- The first argument is the title; `description` is optional for details.
- Other sonner APIs (promise, action, duration, etc.) remain available — see the sonner documentation.
- Never mount more than one `Toaster`; duplicated toasts are usually a symptom of Toaster being mounted in several layouts.
