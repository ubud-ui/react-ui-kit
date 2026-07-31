import { ArrowDownIcon, ArrowsUpDownIcon, ArrowUpIcon } from "@heroicons/react/24/outline";
import { Button } from "@/components/shadcn";
import { MouseEventHandler } from "react";

type TableSortButtonProps = {
  label: string;
  isSorted: string;
  onClick?: MouseEventHandler;
};

export const TableSortButton = ({ label, onClick, isSorted }: TableSortButtonProps) => {
  return (
    <Button variant="ghost" className="p-0" onClick={onClick}>
      {label}
      {{
        asc: <ArrowUpIcon className="size-5" />,
        desc: <ArrowDownIcon className="size-5" />,
      }[isSorted] ?? <ArrowsUpDownIcon className="size-5" />}
    </Button>
  );
};
