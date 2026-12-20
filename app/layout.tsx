import type { Metadata } from "next";
import { ClerkProvider } from '@clerk/nextjs';
import { viVN } from '@clerk/localizations';
import { authConfigured } from '@/lib/site-auth';
import "./globals.css";
import "./contributions.css";
import "./medical-documents.css";
import "./feedback.css";
import "./navigation.css";
import "./pathology.css";
import "./pathology-learning.css";
import "./sigma-westgard.css";
import "./hematology-learning.css";
import "./hematology-flags.css";
import "./specimen-learning.css";
import "./chemistry-protocol.css";
import "./coagulation-learning.css";
import "./immunology-learning.css";
import "./motion.css";
import "./prayer.css";
import "./live-lab.css";
import "./redesign.css";
import {CommunityPhotos} from "@/components/community-photos";
export const metadata: Metadata = {title:"Bách Hoá Xét Nghiệm — Khám phá thế giới xét nghiệm y học",description:"Atlas xét nghiệm y học: ảnh hiển vi có nguồn, tế bào máu, vi sinh vật, thiết bị và công cụ quản lý chất lượng.",icons:{icon:"/favicon.svg",shortcut:"/favicon.svg"}};
export default function RootLayout({children}:Readonly<{children:React.ReactNode}>){
  const content = <CommunityPhotos enabled={!!process.env.DATABASE_URL}>{children}</CommunityPhotos>;
  return <html lang="vi"><head>
    <script dangerouslySetInnerHTML={{__html:`
      window.addEventListener('pagereveal',function(event){
        if(!event.viewTransition)return;
        var activation=window.navigation && window.navigation.activation;
        if(!activation || !activation.from)return;
        var from=new URL(activation.from.url).pathname.split('/').filter(Boolean);
        var to=location.pathname.split('/').filter(Boolean);
        var backwards=activation.entry.index<activation.from.index || to.length<from.length;
        if(backwards && event.viewTransition.types)event.viewTransition.types.add('back');
      });
    `}}/>
  </head><body>{authConfigured() ? <ClerkProvider localization={viVN} signInUrl="/dang-nhap" signUpUrl="/dang-ky" signInFallbackRedirectUrl="/dong-gop" signUpFallbackRedirectUrl="/dong-gop">{content}</ClerkProvider> : content}</body></html>;
}
