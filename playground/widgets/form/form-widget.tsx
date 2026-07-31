import {
  Button,
  FloatingSheet,
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  FormSection,
  Input,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  SheetBody,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  Switch,
  Textarea,
} from "@/components";
import { zodResolver } from "@hookform/resolvers/zod";
import { BanknotesIcon, CubeIcon } from "@heroicons/react/24/outline";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";

/**
 * Sample standar pembuatan form ui-kit:
 * 1. Schema zod = single source of truth validasi; DTO dari z.infer.
 * 2. useForm + zodResolver + defaultValues lengkap (form selalu controlled).
 * 3. Field dikelompokkan per FormSection; tiap field pakai anatomi
 *    FormField → FormItem → FormLabel(required) → FormControl → FormMessage.
 * 4. Di dalam sheet: <form> membungkus SheetBody + SheetFooter sehingga
 *    tombol submit ada DI DALAM form (Enter-to-submit jalan, tanpa form id).
 */

const CATEGORIES = ["Minuman", "Camilan", "Bahan Dapur", "Kerajinan"];

const productFormSchema = z.object({
  name: z.string().min(3, "Nama produk minimal 3 karakter"),
  category: z.string().min(1, "Kategori wajib dipilih"),
  description: z.string().optional(),
  price: z
    .string()
    .min(1, "Harga wajib diisi")
    .refine((value) => Number(value) >= 1000, "Harga minimal Rp1.000"),
  stock: z
    .string()
    .min(1, "Stok wajib diisi")
    .refine((value) => Number.isInteger(Number(value)) && Number(value) >= 0, "Stok harus angka bulat ≥ 0"),
  preorder: z.boolean(),
});

type ProductFormDto = z.infer<typeof productFormSchema>;

const DEFAULT_VALUES: ProductFormDto = {
  name: "",
  category: "",
  description: "",
  price: "",
  stock: "",
  preorder: false,
};

export const FormSheetDemo = () => {
  const [open, setOpen] = useState(false);
  const [isPending, setIsPending] = useState(false);

  const form = useForm<ProductFormDto>({
    resolver: zodResolver(productFormSchema),
    defaultValues: DEFAULT_VALUES,
  });

  const handleOpenChange = (next: boolean) => {
    setOpen(next);
    if (!next) form.reset(DEFAULT_VALUES);
  };

  const onSubmit = (dto: ProductFormDto) => {
    // Simulasi mutation — di app nyata panggil API di sini
    setIsPending(true);
    setTimeout(() => {
      setIsPending(false);
      toast.success(`Produk "${dto.name}" tersimpan`);
      handleOpenChange(false);
    }, 1200);
  };

  return (
    <>
      <Button onClick={() => setOpen(true)}>Tambah Produk (Form di Sheet)</Button>

      <FloatingSheet open={open} onOpenChange={handleOpenChange} confirmClose contentClassName="sm:max-w-xl">
        {(requestClose) => (
          <>
            <SheetHeader className="text-left">
              <SheetTitle>Tambah Produk</SheetTitle>
              <SheetDescription>Lengkapi form berikut untuk menambahkan produk baru</SheetDescription>
            </SheetHeader>

            {/* <form> membungkus SheetBody + SheetFooter: tombol submit tetap
                di dalam form, body scroll, header/footer diam. Tanpa gap —
                konten scroll terpotong pas di border header/footer. */}
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="flex min-h-0 flex-1 flex-col">
                <SheetBody className="space-y-8">
                  <FormSection icon={<CubeIcon className="size-5" />} title="Informasi Produk" description="Identitas produk di katalog">
                    <FormField
                      control={form.control}
                      name="name"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel required>Nama Produk</FormLabel>
                          <FormControl>
                            <Input placeholder="cth. Kopi Gayo" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="category"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel required>Kategori</FormLabel>
                          <Select value={field.value} onValueChange={field.onChange}>
                            <FormControl>
                              <SelectTrigger>
                                <SelectValue placeholder="Pilih kategori" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              {CATEGORIES.map((item) => (
                                <SelectItem key={item} value={item}>
                                  {item}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="description"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Deskripsi</FormLabel>
                          <FormControl>
                            <Textarea rows={3} placeholder="Ceritakan keunggulan produk..." {...field} />
                          </FormControl>
                          <FormDescription>Opsional — tampil di halaman detail produk.</FormDescription>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </FormSection>

                  <FormSection
                    icon={<BanknotesIcon className="size-5" />}
                    title="Harga & Stok"
                    description="Penentuan harga jual dan ketersediaan"
                  >
                    <div className="grid gap-5 sm:grid-cols-2">
                      <FormField
                        control={form.control}
                        name="price"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel required>Harga (Rp)</FormLabel>
                            <FormControl>
                              <Input type="number" inputMode="numeric" placeholder="85000" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={form.control}
                        name="stock"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel required>Stok</FormLabel>
                            <FormControl>
                              <Input type="number" inputMode="numeric" placeholder="10" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>
                    <FormField
                      control={form.control}
                      name="preorder"
                      render={({ field }) => (
                        <FormItem className="flex flex-row items-center justify-between gap-3 rounded-lg border p-3">
                          <div className="space-y-0.5">
                            <FormLabel>Pre-order</FormLabel>
                            <FormDescription>Produk dikirim setelah periode pre-order selesai.</FormDescription>
                          </div>
                          <FormControl>
                            <Switch checked={field.value} onCheckedChange={field.onChange} />
                          </FormControl>
                        </FormItem>
                      )}
                    />
                  </FormSection>
                </SheetBody>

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
    </>
  );
};
