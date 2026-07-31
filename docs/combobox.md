# Combobox

Dropdown pilihan dengan pencarian (searchable), tombol clear, dan dukungan pencarian server-side.

## Import

```tsx
import { Combobox } from "@ubud-ui/react-ui-kit";
```

## Contoh pemakaian

`options` bertipe `{ value: string; label: string }[]`:

```tsx
const [selected, setSelected] = useState<{ value: string; label: string } | null>(null);
const [options, setOptions] = useState(allOptions);

<Combobox
  initialValue={selected}
  options={options}
  onChange={(val) => setSelected(val)}
  onClear={() => setSelected(null)} // clearable → tombol X
  searchable
  clearable
  customableSearch // search dikontrol sendiri (server-side)
  onSearch={(keyword) => refetch(keyword)} // debounce/fetch di sisi aplikasi
/>;
```

## Props utama

| Prop                          | Keterangan                                                            |
| ----------------------------- | --------------------------------------------------------------------- |
| `initialValue`                | Opsi terpilih saat ini (`{ value, label }` atau `null`)               |
| `options`                     | Daftar opsi yang ditampilkan                                          |
| `onChange`                    | Dipanggil saat user memilih opsi                                      |
| `onClear`                     | Dipanggil saat tombol X ditekan (aktif bila `clearable`)              |
| `searchable`                  | Menampilkan input pencarian di dalam dropdown                         |
| `customableSearch`            | Pencarian dikontrol aplikasi (bukan filter client bawaan)             |
| `customableSearchPlaceholder` | Placeholder input pencarian                                           |
| `onSearch`                    | Callback keyword — lakukan filter/fetch sendiri lalu update `options` |
| `prependIcon` / `appendIcon`  | Icon di kiri/kanan trigger (ReactNode)                                |

## Pattern server-side search

Untuk pencarian ke API, aktifkan `customableSearch` dan lakukan fetch di `onSearch` (disarankan dengan debounce), lalu perbarui state `options` dari hasilnya. Combobox tidak melakukan fetch sendiri.
