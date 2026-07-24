import type { Metadata } from "next";
import NotFoundPage from "@/components/global/NotFoundPage";

export const metadata: Metadata = {
  title: "404 Seite nicht gefunden - Juravia",
};

export default function NotFound() {
  return <NotFoundPage />;
}
