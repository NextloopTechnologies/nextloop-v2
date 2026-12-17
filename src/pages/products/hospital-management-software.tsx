import fs from 'fs';
import type { GetStaticProps } from 'next';
import { Noto_Sans, Plus_Jakarta_Sans } from 'next/font/google';
import path from 'path';
import React from 'react';

import '../../styles/hospital-hms.css';

import BlogSection from '../../components/BlogSection';
import HmsDemoForm from '../../components/ClientHtmlPages/HmsDemoForm';
import SlotPortal from '../../components/ClientHtmlPages/SlotPortal';
import StaticHtml from '../../components/ClientHtmlPages/StaticHtml';
import Layout from '../../components/Layout/Layout';
import Seo from '../../components/Seo';
import { BlogData } from '../../types';
import { fetchLatestBlogs } from '../../utils/fetchBlogdata';
import { breadcrumbSchema, faqSchema } from '../../utils/structuredData';

const noto = Noto_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  display: 'swap',
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['600', '800'],
  display: 'swap',
});

const TITLE = 'Hospital Claims Management and HMS | OSpital';
const DESC =
  'Hospital system with a claims team built in: front desk, billing, wards and EMR, plus TPA, insurance and Ayushman claims followed until paid. Free demo.';

const hmsFaqs = [
  {
    question: 'Why are hospital insurance claims rejected?',
    answer:
      "Most cuts and rejections come from the file, not the treatment: a missing report, an unsigned page, a late reply to a query, or papers that do not match that payer's own list. OSpital checks every file against the payer's checklist and common rejection reasons before it is sent.",
  },
  {
    question: 'What is the time limit for cashless approval?',
    answer:
      'Under the IRDAI Master Circular of 29 May 2024, insurers must decide a cashless request within 1 hour and a discharge request within 3 hours. OSpital tracks both clocks on every case, so your desk can see which approvals are close to the limit.',
  },
  {
    question: 'Do we have to change our hospital software?',
    answer:
      "You can start with claims beside your current software. When you are ready, you move fully to OSpital: front desk, billing, wards and doctors' records on one system, and our team moves your data across and trains your staff on site.",
  },
  {
    question: 'Who handles our claims?',
    answer:
      "Claims executives and doctors from our claims partner, a firm with about 10 years in hospital claims, with our software keeping every case on track. Nothing is sent without your hospital's own documents.",
  },
  {
    question: 'Which schemes and insurers do you cover?',
    answer:
      'Mahatma Jyotirao Phule Jan Arogya Yojana and PM-JAY, the Madhya Pradesh state scheme, CGHS, and the main insurers and TPAs. Tell us yours during the demo.',
  },
  {
    question: 'Will your team see our patient data?',
    answer:
      'Only the staff assigned to your claims. Every access is logged and you can see the log. All data is stored in India.',
  },
  {
    question: 'What happens in the free demo?',
    answer:
      "We walk you through the whole system on sample data, by video call or at your hospital: front desk, billing, wards, doctors' records and claims. Then we suggest how your hospital would start and what moving over involves.",
  },
  {
    question: 'Does it help with NABH?',
    answer:
      'Papers collected for claims are also filed as evidence for NABH assessment, so your accreditation file grows as you work.',
  },
  {
    question: 'Do we have to buy everything?',
    answer:
      'No. Every module is included in one plan; start with claims or with the EMR and switch on more whenever you like. Your records carry over and nothing is entered twice.',
  },
  {
    question: 'Do you support ABHA and ABDM?',
    answer:
      "Yes: we create and verify ABHA at registration and share records through ABDM with the patient's consent.",
  },
  {
    question: 'How do our staff learn the software?',
    answer:
      'Every screen has a guided walkthrough with written steps and audio in English, Hindi and Marathi, and a demo mode that shows each workflow on sample data. Support is available 24 hours a day.',
  },
];

const jsonLd = [
  {
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    name: 'OSpital',
    applicationCategory: 'BusinessApplication',
    operatingSystem: 'Web',
    url: 'https://www.nextlooptechnologies.com/products/hospital-management-software/',
    provider: { '@type': 'Organization', name: 'Nextloop Technologies' },
    areaServed: { '@type': 'Country', name: 'India' },
    description: DESC,
  },
  faqSchema(hmsFaqs),
  breadcrumbSchema([
    { name: 'Home', path: '/' },
    { name: 'Products', path: '/products/hospital-management-software/' },
    {
      name: 'Hospital Management Software',
      path: '/products/hospital-management-software/',
    },
  ]),
];

const HospitalManagementSoftware: React.FC<{
  blogData: BlogData[];
  hmsMarkup: string;
}> = ({ blogData, hmsMarkup }) => (
  <Layout headerColor='bg-white text-black shadow-md'>
    <Seo title={TITLE} description={DESC} jsonLd={jsonLd} />
    <div className={`nl-hms ${noto.className} ${jakarta.className}`}>
      <StaticHtml html={hmsMarkup} />
      <SlotPortal id='hms-form-slot'>
        <HmsDemoForm />
      </SlotPortal>
      <div className='dock'>
        <a className='btn' href='#demo'>
          Book a free demo
        </a>
        <a
          className='btn wa'
          href='https://wa.me/919893738323'
          rel='noopener noreferrer'
        >
          WhatsApp
        </a>
      </div>
    </div>
    <BlogSection blogData={blogData} />
  </Layout>
);

export default HospitalManagementSoftware;

export const getStaticProps: GetStaticProps = async () => {
  const hmsMarkup = fs.readFileSync(
    path.join(process.cwd(), 'src/content/hms.html'),
    'utf8'
  );
  return {
    props: { blogData: await fetchLatestBlogs(3), hmsMarkup },
    revalidate: 3600,
  };
};
