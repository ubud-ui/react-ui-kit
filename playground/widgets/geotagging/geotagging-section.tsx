import { Section } from "../../shared/section";
import { CodeSnippet, UsageDocs } from "../../shared/usage-docs";
import { GeotaggingWizardWidget } from "./geotagging-wizard-widget";

export const GeotaggingSection = () => (
  <Section
    id="geotagging"
    title="Geotagging — Wizard + react-hook-form"
    description="Repro kasus aplikasi nyata: komponen di-unmount/remount saat pindah step, koordinatnya sudah terisi di form, dan Google Maps bisa jadi tidak bisa dipakai."
  >
    <GeotaggingWizardWidget />
    <UsageDocs>
      <CodeSnippet
        title="Binding ke react-hook-form (field tunggal)"
        code={`
import { GeotaggingInput } from "@ubud-ui/react-ui-kit";
import { z } from "zod";

// Simpan koordinat sebagai SATU field object — value GeotaggingInput
// memang { latitude, longitude }, jadi tidak perlu sinkronisasi dua field.
const schema = z.object({
  geo: z
    .object({
      latitude: z.number().nullable(),
      longitude: z.number().nullable(),
    })
    .refine((p) => p.latitude != null && p.longitude != null, "Titik koordinat wajib dipilih"),
});

type Dto = z.infer<typeof schema>;

const form = useForm<Dto>({
  resolver: zodResolver(schema),
  defaultValues: { geo: { latitude: -7.7955, longitude: 110.3695 } }, // data tersimpan
});

<FormField
  control={form.control}
  name="geo"
  render={({ field }) => (
    <FormItem>
      <FormLabel>Titik koordinat</FormLabel>
      <FormControl>
        <GeotaggingInput
          apiKey={process.env.NEXT_PUBLIC_GOOGLE_MAPS_KEY}
          value={field.value}
          onChange={field.onChange}
          onAddressChange={(address) => form.setValue("address", address)}
        />
      </FormControl>
      <FormMessage />
    </FormItem>
  )}
/>

// Mengeset koordinat dari luar (hasil GPS, pilih lokasi di halaman lain):
form.setValue("geo", { latitude: -8.5069, longitude: 115.2625 }, { shouldDirty: true });
// Peta (Google maupun OSM) otomatis meng-center + memindah marker ke titik itu.
`}
      />
      <CodeSnippet
        title="Checklist saat menguji di aplikasi"
        code={`
1. Buka step geotagging dengan form yang sudah berisi lat/long -> marker langsung di titik itu.
2. Klik "Selanjutnya" lalu "Kembali" (step di-unmount/remount) -> tetap di titik yang sama,
   TIDAK blank. Ini kasus yang dulu bikin macet: gm_authFailure hanya fires sekali per
   pemuatan script, jadi kegagalan Google diingat di level modul dan remount langsung
   memakai OSM.
3. Klik "Isi koordinat manual" lalu "Tampilkan peta" -> peta kembali tampil tanpa error.
4. Panel "Error asinkron tertangkap" harus 0. Error lama yang bocor dari bundle Google
   ("Failed to execute 'observe' on 'IntersectionObserver'") muncul karena DOM peta
   di-cabut saat promise internal Google masih berjalan — sekarang layer peta hanya
   disembunyikan, tidak di-unmount.
5. Ganti ke "Tanpa key": Google Maps tidak ikut dimuat sama sekali.
`}
      />
    </UsageDocs>
  </Section>
);
