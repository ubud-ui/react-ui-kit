import {
  Button,
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  FormSection,
  GeotaggingInput,
  Input,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Textarea,
} from "@/components";
import { zodResolver } from "@hookform/resolvers/zod";
import { CheckCircleIcon, ExclamationTriangleIcon } from "@heroicons/react/24/outline";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";

/**
 * Repro kasus aplikasi nyata (karirhub): GeotaggingInput hidup di DALAM satu
 * step wizard — jadi dia di-unmount/remount tiap kali prev/next — sementara
 * koordinatnya sudah lebih dulu diisi di react-hook-form (data tersimpan).
 *
 * Yang diuji demo ini:
 * 1. nilai RHF → marker/peta harus langsung nge-center ke titik itu,
 * 2. pindah step lalu balik lagi → tetap konsisten, tidak blank,
 * 3. Google Maps mati (key rusak / tanpa key) → fallback OSM jalan terus,
 * 4. tidak ada error asinkron bocor dari bundle Google Maps.
 */

const DEMO_API_KEY = "AIzaSyC2gvM06GZqsLPdZz9s_Y4dKj0kFAamZpw";

const KEY_MODES = {
  valid: { label: "Key valid — Google Maps", apiKey: DEMO_API_KEY },
  broken: { label: "Key mati — harus fallback OSM", apiKey: "INVALID_KEY_TANPA_BILLING" },
  none: { label: "Tanpa key — langsung OSM", apiKey: undefined },
} as const;

type KeyMode = keyof typeof KEY_MODES;

const wizardSchema = z.object({
  name: z.string().min(3, "Nama entitas minimal 3 karakter"),
  address: z.string().min(5, "Alamat lengkap wajib diisi"),
  geo: z
    .object({
      latitude: z.number().nullable(),
      longitude: z.number().nullable(),
    })
    .refine((point) => point.latitude != null && point.longitude != null, "Titik koordinat wajib dipilih"),
});

type WizardDto = z.infer<typeof wizardSchema>;

// Titik "tersimpan" dari server: form sudah terisi sebelum peta pertama kali mount.
const SAVED_VALUES: WizardDto = {
  name: "Malioboro Craft House",
  address: "Jl. Malioboro No. 1, Sosromenduran, Yogyakarta",
  geo: { latitude: -7.7955, longitude: 110.3695 },
};

const STEPS = [
  { title: "Identitas", fields: ["name", "address"] as (keyof WizardDto)[] },
  { title: "Titik lokasi", fields: ["geo"] as (keyof WizardDto)[] },
  { title: "Ringkasan", fields: [] as (keyof WizardDto)[] },
];

/**
 * Penangkap error asinkron global: bug sebelumnya justru cuma kelihatan di
 * console ("Uncaught (in promise) TypeError: Failed to execute 'observe' on
 * 'IntersectionObserver'..."), jadi di sini kita tampilkan apa adanya.
 */
function useAsyncErrorCapture() {
  const [errors, setErrors] = useState<string[]>([]);

  useEffect(() => {
    const push = (message: string) => setErrors((prev) => (prev.includes(message) ? prev : [...prev, message].slice(-4)));
    const onRejection = (event: PromiseRejectionEvent) => push(String(event.reason?.message ?? event.reason ?? event));
    const onError = (event: ErrorEvent) => push(String(event.message ?? event.error ?? event));

    window.addEventListener("unhandledrejection", onRejection);
    window.addEventListener("error", onError);
    return () => {
      window.removeEventListener("unhandledrejection", onRejection);
      window.removeEventListener("error", onError);
    };
  }, []);

  return { errors, clear: () => setErrors([]) };
}

export const GeotaggingWizardWidget = () => {
  const [step, setStep] = useState(0);
  const [keyMode, setKeyMode] = useState<KeyMode>("broken");
  const { errors: asyncErrors, clear: clearAsyncErrors } = useAsyncErrorCapture();

  const form = useForm<WizardDto>({
    resolver: zodResolver(wizardSchema),
    defaultValues: SAVED_VALUES,
  });

  const geo = form.watch("geo");

  const goToNextStep = async () => {
    const valid = await form.trigger(STEPS[step].fields);
    if (!valid) {
      toast.error("Lengkapi dulu isian step ini");
      return;
    }
    clearAsyncErrors();
    setStep((current) => Math.min(current + 1, STEPS.length - 1));
  };

  const goToPreviousStep = () => {
    clearAsyncErrors();
    setStep((current) => Math.max(current - 1, 0));
  };

  const onSubmit = (values: WizardDto) => {
    toast.success(`Submit: ${values.geo.latitude}, ${values.geo.longitude}`);
    console.log(values, "geotagging wizard values");
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="flex flex-col gap-4">
        {/* Step indicator + pemilih kondisi key */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            {STEPS.map((item, index) => (
              <button
                key={item.title}
                type="button"
                onClick={() => setStep(index)}
                className={`rounded-full px-3 py-1 text-xs font-medium transition-colors ${
                  index === step ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground hover:bg-muted/70"
                }`}
              >
                {index + 1}. {item.title}
              </button>
            ))}
          </div>
          <Select value={keyMode} onValueChange={(next) => setKeyMode(next as KeyMode)}>
            <SelectTrigger className="w-[260px]">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {Object.entries(KEY_MODES).map(([value, item]) => (
                <SelectItem key={value} value={value}>
                  {item.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Panel pemantau error asinkron */}
        <div className="rounded-lg border bg-background p-3">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-start gap-2">
              {asyncErrors.length === 0 ? (
                <CheckCircleIcon className="mt-0.5 size-4 shrink-0 text-success-600" />
              ) : (
                <ExclamationTriangleIcon className="mt-0.5 size-4 shrink-0 text-danger-500" />
              )}
              <div className="text-xs">
                <p className="font-medium">Error asinkron tertangkap: {asyncErrors.length}</p>
                {asyncErrors.length === 0 ? (
                  <p className="mt-1 text-muted-foreground">
                    Tidak ada promise rejection / error internal Google Maps. pindah step, bolak-balik manual ↔ peta, dan ganti kondisi key
                    tidak boleh memunculkan angka di sini.
                  </p>
                ) : (
                  <ul className="mt-1 list-disc space-y-1 pl-4 text-destructive">
                    {asyncErrors.map((message) => (
                      <li key={message} className="break-words">
                        {message}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
            <Button type="button" variant="ghost" size="sm" className="h-7 shrink-0 px-2 text-xs" onClick={clearAsyncErrors}>
              Bersihkan
            </Button>
          </div>
        </div>

        {step === 0 && (
          <div className="flex flex-col gap-4">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Nama entitas</FormLabel>
                  <FormControl>
                    <Input placeholder="Nama entitas" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="address"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Alamat lengkap</FormLabel>
                  <FormControl>
                    <Textarea rows={3} placeholder="Alamat lengkap" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>
        )}

        {step === 1 && (
          <FormSection title="Titik lokasi" description="Nilai koordinat datang dari react-hook-form, bukan dari state komponen.">
            <FormField
              control={form.control}
              name="geo"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Titik koordinat</FormLabel>
                  <FormControl>
                    {/* key={keyMode} memaksa remount penuh saat kondisi key diganti,
                        sama seperti wizard prev/next me-remount step ini. */}
                    <GeotaggingInput
                      key={keyMode}
                      apiKey={KEY_MODES[keyMode].apiKey}
                      value={field.value}
                      onChange={field.onChange}
                      onAddressChange={(address) => form.setValue("address", address, { shouldDirty: true })}
                    />
                  </FormControl>
                  <FormDescription>
                    Marker harus tetap berada di {String(geo.latitude)}, {String(geo.longitude)} setiap kali step ini dibuka lagi.
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="flex flex-wrap gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => {
                  // Simulasi aplikasi menyetel koordinat dari luar (hasil GPS / pilih di halaman lain).
                  form.setValue("geo", { latitude: -8.5069, longitude: 115.2625 }, { shouldDirty: true });
                  toast.success("Koordinat diset via form.setValue (Ubud, Bali)");
                }}
              >
                Set koordinat via form.setValue
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => {
                  form.reset(SAVED_VALUES);
                  toast.success("Form direset ke nilai tersimpan (Yogyakarta)");
                }}
              >
                Reset ke nilai tersimpan
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => {
                  form.setValue("geo", { latitude: null, longitude: null });
                  toast.info("Koordinat dikosongkan — peta kembali ke default center");
                }}
              >
                Kosongkan koordinat
              </Button>
            </div>
          </FormSection>
        )}

        {step === 2 && (
          <div className="flex flex-col gap-2">
            <p className="text-sm font-medium">Ringkasan</p>
            <pre className="overflow-x-auto rounded-lg bg-muted/50 p-3 text-xs">
              {JSON.stringify({ name: form.watch("name"), address: form.watch("address"), geo }, null, 2)}
            </pre>
          </div>
        )}

        <div className="flex items-center justify-between gap-2">
          <Button type="button" variant="outline" disabled={step === 0} onClick={goToPreviousStep}>
            Kembali
          </Button>
          {step < STEPS.length - 1 ? (
            <Button type="button" onClick={goToNextStep}>
              Selanjutnya
            </Button>
          ) : (
            <Button type="submit">Simpan</Button>
          )}
        </div>
      </form>
    </Form>
  );
};
