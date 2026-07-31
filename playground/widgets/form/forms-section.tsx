import { Section } from "../../shared/section";
import { CodeSnippet, UsageDocs } from "../../shared/usage-docs";
import { FormSheetDemo } from "./form-widget";

export const FormsSection = () => (
  <Section
    id="form"
    title="Form Standar (RHF + Zod)"
    description="Standar pembuatan form: schema zod sebagai sumber validasi, react-hook-form, field dikelompokkan dengan FormSection, dan integrasi form di dalam Sheet — dokumentasi lengkap di docs/form.md."
  >
    <FormSheetDemo />
    <UsageDocs>
      <CodeSnippet
        title="Aturan dasar — schema zod + useForm"
        code={`
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";

// 1. Schema zod = satu-satunya sumber aturan validasi
const productFormSchema = z.object({
  name: z.string().min(3, "Nama produk minimal 3 karakter"),
  category: z.string().min(1, "Kategori wajib dipilih"),
  description: z.string().optional(),
});

// 2. DTO selalu diturunkan dari schema — jangan tulis type manual
type ProductFormDto = z.infer<typeof productFormSchema>;

// 3. defaultValues WAJIB lengkap supaya semua field controlled sejak awal
const form = useForm<ProductFormDto>({
  resolver: zodResolver(productFormSchema),
  defaultValues: { name: "", category: "", description: "" },
});
`}
      />
      <CodeSnippet
        title="Anatomi field — FormSection + FormField"
        code={`
import {
  Form, FormControl, FormField, FormItem, FormLabel, FormMessage, FormSection, Input,
} from "@ubud-ui/react-ui-kit";
import { CubeIcon } from "@heroicons/react/24/outline";

<Form {...form}>
  <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
    {/* Kelompokkan field per topik dengan FormSection */}
    <FormSection icon={<CubeIcon className="size-5" />} title="Informasi Produk" description="Identitas produk di katalog">
      <FormField
        control={form.control}
        name="name"
        render={({ field }) => (
          <FormItem>
            <FormLabel required>Nama Produk</FormLabel> {/* required → tanda * merah */}
            <FormControl>
              <Input placeholder="cth. Kopi Gayo" {...field} />
            </FormControl>
            <FormMessage /> {/* pesan error dari zod, otomatis */}
          </FormItem>
        )}
      />
    </FormSection>
  </form>
</Form>
`}
      />
      <CodeSnippet
        title="Form di dalam Sheet — tombol submit di SheetFooter"
        code={`
{/* <form> membungkus SheetBody + SheetFooter → tombol submit ada DI DALAM
    form (Enter-to-submit jalan, tanpa atribut form-id), body tetap scroll,
    header/footer diam dengan border bawaan. Tanpa gap — konten scroll
    terpotong pas di border. */}
<FloatingSheet open={open} onOpenChange={handleOpenChange} confirmClose contentClassName="sm:max-w-xl">
  {(requestClose) => (
    <>
      <SheetHeader className="text-left">
        <SheetTitle>Tambah Produk</SheetTitle>
        <SheetDescription>Lengkapi form berikut</SheetDescription>
      </SheetHeader>

      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="flex min-h-0 flex-1 flex-col">
          <SheetBody className="space-y-8">{/* ...FormSection... */}</SheetBody>

          <SheetFooter>
            <Button type="button" variant="outline" onClick={requestClose} disabled={isPending}>
              Batal
            </Button>
            <Button type="submit" disabled={isPending}>
              {isPending ? "Sedang menyimpan..." : "Simpan"}
            </Button>
          </SheetFooter>
        </form>
      </Form>
    </>
  )}
</FloatingSheet>
`}
      />
    </UsageDocs>
  </Section>
);
