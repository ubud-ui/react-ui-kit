import { DetailedHTMLProps } from "react";

export const PDFViewer = ({
  pdfUrl,
  ...props
}: { pdfUrl: string } & DetailedHTMLProps<React.IframeHTMLAttributes<HTMLIFrameElement>, HTMLIFrameElement>) => {
  return (
    <div>
      <iframe src={pdfUrl} {...props} />
    </div>
  );
};
