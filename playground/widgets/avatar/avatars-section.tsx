import { Avatar, AvatarFallback, AvatarImage, Button, Tooltip, TooltipContent, TooltipTrigger } from "@/components";
import { Row, Section } from "../../shared/section";
import { CodeSnippet, UsageDocs } from "../../shared/usage-docs";

export const AvatarsSection = () => (
  <Section id="avatars" title="Avatar & Tooltip">
    <Row>
      <Avatar>
        <AvatarImage src="https://github.com/shadcn.png" alt="avatar" />
        <AvatarFallback>UB</AvatarFallback>
      </Avatar>
      <Avatar>
        <AvatarFallback className="bg-primary-100 text-primary-700">MR</AvatarFallback>
      </Avatar>
      <Tooltip>
        <TooltipTrigger asChild>
          <Button variant="outline">Hover saya</Button>
        </TooltipTrigger>
        <TooltipContent>Tooltip dari ui-kit</TooltipContent>
      </Tooltip>
    </Row>
    <UsageDocs>
      <CodeSnippet
        title="Avatar"
        code={`
import { Avatar, AvatarFallback, AvatarImage } from "@ubud-ui/react-ui-kit";

// AvatarFallback tampil saat gambar gagal dimuat / tidak ada
<Avatar>
  <AvatarImage src={user.photoUrl} alt={user.name} />
  <AvatarFallback>{user.initials}</AvatarFallback>
</Avatar>
`}
      />
      <CodeSnippet
        title="Tooltip"
        code={`
import { Tooltip, TooltipContent, TooltipTrigger } from "@ubud-ui/react-ui-kit";

// asChild → trigger menempel ke elemen anak tanpa wrapper tambahan
<Tooltip>
  <TooltipTrigger asChild>
    <Button variant="outline">Hover saya</Button>
  </TooltipTrigger>
  <TooltipContent>Penjelasan singkat aksi ini</TooltipContent>
</Tooltip>
`}
      />
    </UsageDocs>
  </Section>
);
