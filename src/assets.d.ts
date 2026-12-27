declare module '*?url' {
  const url: string;
  export default url;
}
declare module 'virtual:sql-worker-source' {
  const src: string;
  export default src;
}

interface ImportMeta { readonly env: Record<string,string>; }
