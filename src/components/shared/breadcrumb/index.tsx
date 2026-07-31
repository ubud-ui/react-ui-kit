import {
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
  Breadcrumb as ShadcnBreadcrumb,
} from "@/components/shadcn";

export type BreadcrumbsType = {
  label: string;
  href?: string;
  icon?: React.ReactNode;
  link: any;
};

export const Breadcrumb = ({ breadcrumbs, id }: { breadcrumbs: BreadcrumbsType[]; id?: string }) => {
  return (
    <ShadcnBreadcrumb className="flex-none">
      <BreadcrumbList>
        {breadcrumbs.map((val, index, arr) => (
          <div key={"breadcrumb-" + index} className="flex items-center space-x-2.5">
            <BreadcrumbItem>
              {arr.length != index + 1 ? (
                <BreadcrumbLink className="hover:text-primary" asChild>
                  <val.link to={val.href || "/"}>{val.label}</val.link>
                </BreadcrumbLink>
              ) : (
                <BreadcrumbPage>{id ? `#${id?.toString()?.split("-")[0]}` : val.label}</BreadcrumbPage>
              )}
            </BreadcrumbItem>
            {arr.length != index + 1 && <BreadcrumbSeparator />}
          </div>
        ))}
      </BreadcrumbList>
    </ShadcnBreadcrumb>
  );
};
