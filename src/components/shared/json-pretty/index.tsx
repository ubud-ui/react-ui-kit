import ReactJSONPretty from "react-json-pretty";

const baseTheme = {
  main: "color:#66d9ef;background:#14263A;border-radius: 8px;padding:4px;white-space: pre-wrap;overflow-x:scroll; overflow-y:scroll; max-height: 80vh",
  error: "color:#66d9ef;background:#272822;",
  key: "color:yellow;",
  string: "color:#45eb88;white-space:nowrap",
  value: "color:#45eb88;",
  boolean: "color:#45eb88;",
};

export const JSONPretty = ({ data, fontSize = "14px" }: { data: any; fontSize?: string }) => {
  const theme = {
    ...baseTheme,
    main: `${baseTheme.main}; font-size: ${fontSize}`,
  };

  return <ReactJSONPretty data={data} theme={theme} />;
};
