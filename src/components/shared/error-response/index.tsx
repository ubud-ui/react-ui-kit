import { Alert, AlertDescription, AlertTitle } from "@/components/shadcn";

export const ErrorResponse = ({ statusCode, message }: { statusCode: number; message: string }) => {
  return (
    <div className="flex  w-full items-center justify-center">
      <Alert className="mx-10" variant="danger">
        <AlertTitle>{statusCode || ""} Error fetching data </AlertTitle>
        <AlertDescription>{message}</AlertDescription>
      </Alert>
    </div>
  );
};
