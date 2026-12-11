import "../lapidary/lapidary.css";
import "../../../components/rough-materials.css";
import "./materials.css";

export const revalidate = 60;

export default function MaterialsLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <>{children}</>;
}
