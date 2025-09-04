/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_PAYSTACK_PUBLIC_KEY: string;
  readonly VITE_LS_OVERLAY_URL_TEST: string;
  readonly VITE_LS_OVERLAY_URL_PROD: string;
  readonly MODE: string;
  // add more env variables here if needed
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}