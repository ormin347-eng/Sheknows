import type { Config } from "tailwindcss";
const config: Config = { content: ["./app/**/*.{js,ts,jsx,tsx,mdx}"], theme: { extend: { colors: { paper:"#FAF9F6", ink:"#1C1917", sage:"#3F6212", line:"#E5E5E0", navy:"#1E293B" }, boxShadow:{ soft:"0 10px 35px rgba(28,25,23,.05)" } } }, plugins: [] };
export default config;
