// The service catalog: one bilingual source for names, links and page copy.
//
// Consumed by the homepage, /services, /services/[slug], the footer, the
// Organization JSON-LD, llms.txt and the sitemap. Four commercial services;
// cloud and ledger work are supporting capabilities, reachable by URL and linked
// where relevant.
//
// The slugs are older than the names. They stay, so existing links keep working.
//
// Copy rules: describe what a client receives, label examples as examples, and
// never turn a capability into a delivered engagement.

import type { ServiceKey } from '@/lib/enquiry/validate';
import type { Locale } from '@/lib/locale-url';

export type ServiceCopy = {
    name: string;
    /** What a client receives, in one or two sentences. */
    summary: string;
    description: string;
    problem: { title: string; body: string };
    example: { title: string; steps: string[] };
    delivers: { title: string; body: string }[];
    /** What stays with the client or the reviewer. */
    boundary: string;
    cta: string;
};

/** `key` is what the CRM stores. Supporting capabilities have none. */
type Entry = { key?: ServiceKey; slug: string; href: string; copy: Record<Locale, ServiceCopy> };

const SERVICE_PAGES: Entry[] = [
    {
        key: 'enterprise_systems',
        slug: 'software-engineering',
        href: '/services/software-engineering',
        copy: {
            en: {
                name: 'Enterprise Systems',
                summary:
                    'An internal platform that connects records, approvals and reporting. Your team can see who acts next and trace any change.',
                description:
                    'Internal platforms that connect records, approvals and reporting, so a team can see who acts next and trace any change.',
                problem: {
                    title: 'The record is in one place and the decision is in another.',
                    body: 'A request starts in a spreadsheet, gets approved in a message thread and ends up in a monthly report. When someone asks who approved the change and on what basis, the team has to reconstruct it by hand.',
                },
                example: {
                    title: 'A change to a supplier record',
                    steps: [
                        'A coordinator edits the bank account on a supplier record and attaches the supporting letter.',
                        'The change waits for a second person. The record shows whose turn it is and since when.',
                        'The approver compares the old and new values, then approves or returns it with a reason.',
                        'The report uses the approved value. The history keeps both values, both names and the reason.',
                    ],
                },
                delivers: [
                    { title: 'A working platform', body: 'Records, roles, approval steps and reports, built around the way your team already divides the work.' },
                    { title: 'A change history', body: 'Who changed what, when and why, readable by the people who have to answer questions about it.' },
                    { title: 'Migration of existing data', body: 'Imported with checks, and a list of the rows that need a person to look at them.' },
                    { title: 'Tests and documentation', body: 'Acceptance tests your team can run again, with setup and operating notes.' },
                ],
                boundary: 'Approval rules and access rights are your decisions. We build them so they can be read, tested and changed.',
                cta: 'Discuss an internal platform',
            },
            id: {
                name: 'Sistem Perusahaan',
                summary:
                    'Platform internal yang menghubungkan data, persetujuan, dan pelaporan. Tim Anda dapat melihat siapa yang harus bertindak berikutnya dan menelusuri setiap perubahan.',
                description:
                    'Platform internal yang menghubungkan data, persetujuan, dan pelaporan, sehingga tim tahu siapa yang bertindak berikutnya dan dapat menelusuri setiap perubahan.',
                problem: {
                    title: 'Datanya di satu tempat, keputusannya di tempat lain.',
                    body: 'Permintaan dimulai di spreadsheet, disetujui lewat percakapan, lalu muncul di laporan bulanan. Ketika ada yang bertanya siapa yang menyetujui perubahan itu dan apa dasarnya, tim harus menyusun ulang ceritanya secara manual.',
                },
                example: {
                    title: 'Perubahan data pemasok',
                    steps: [
                        'Seorang koordinator mengubah rekening bank pemasok dan melampirkan surat pendukung.',
                        'Perubahan menunggu orang kedua. Data tersebut menunjukkan giliran siapa dan sejak kapan.',
                        'Penyetuju membandingkan nilai lama dan baru, lalu menyetujui atau mengembalikannya beserta alasan.',
                        'Laporan memakai nilai yang disetujui. Riwayat menyimpan kedua nilai, kedua nama, dan alasannya.',
                    ],
                },
                delivers: [
                    { title: 'Platform yang siap dipakai', body: 'Data, peran, tahap persetujuan, dan laporan yang mengikuti pembagian kerja tim Anda.' },
                    { title: 'Riwayat perubahan', body: 'Siapa mengubah apa, kapan, dan mengapa, dalam bentuk yang mudah dibaca oleh orang yang harus menjelaskannya.' },
                    { title: 'Migrasi data yang sudah ada', body: 'Data dipindahkan dengan pemeriksaan, disertai daftar baris yang perlu dilihat langsung oleh tim.' },
                    { title: 'Pengujian dan dokumentasi', body: 'Uji penerimaan yang dapat dijalankan ulang oleh tim Anda, lengkap dengan catatan pemasangan dan pengoperasian.' },
                ],
                boundary: 'Aturan persetujuan dan hak akses tetap menjadi keputusan Anda. Kami membangunnya agar dapat dibaca, diuji, dan diubah.',
                cta: 'Diskusikan platform internal',
            },
        },
    },
    {
        key: 'applied_ai',
        slug: 'artificial-intelligence',
        href: '/services/artificial-intelligence',
        copy: {
            en: {
                name: 'Applied AI & Automation',
                summary:
                    'Document extraction and review with source references, flags where the result is uncertain, and a person making the decision.',
                description:
                    'Document extraction and review with source references, uncertainty flags and human decisions.',
                problem: {
                    title: 'A finding is only useful if the reviewer can check it.',
                    body: 'Reading long documents for a handful of facts is slow. An AI summary is faster, but if it cannot show where an answer came from, the reviewer has to read the document again to trust it.',
                },
                example: {
                    title: 'A clause in an agreement',
                    steps: [
                        'The system reads the agreement and flags a notice period that looks shorter than the agreed standard.',
                        'The finding opens at the exact clause, next to the standard it was compared with.',
                        'A second value is hard to read in the scan, so it is marked uncertain instead of guessed.',
                        'The reviewer finds an exception in the appendix, links it to the finding and records the decision.',
                    ],
                },
                delivers: [
                    { title: 'Extraction with sources', body: 'Every extracted value links to the page and passage it came from.' },
                    { title: 'Uncertainty flags', body: 'Unclear values go to a person. The threshold is agreed with you and can be changed.' },
                    { title: 'A review screen', body: 'Reviewers confirm, correct or reject a finding, and the reason stays with the document version.' },
                    { title: 'An evaluation set', body: 'Sample documents with expected answers, so you can measure the result before and after each change.' },
                ],
                boundary: 'The system prepares the finding. A person decides what it means and what happens next.',
                cta: 'Discuss a document review',
            },
            id: {
                name: 'AI Terapan dan Otomasi',
                summary:
                    'Ekstraksi dan penelaahan dokumen dengan rujukan sumber, penanda saat hasilnya belum pasti, dan keputusan yang tetap diambil manusia.',
                description:
                    'Ekstraksi dan penelaahan dokumen dengan rujukan sumber, penanda ketidakpastian, dan keputusan di tangan manusia.',
                problem: {
                    title: 'Temuan baru berguna bila penelaah dapat memeriksanya.',
                    body: 'Membaca dokumen panjang untuk mencari beberapa fakta memakan waktu. Ringkasan AI memang lebih cepat, tetapi bila sumber jawabannya tidak terlihat, penelaah harus membaca ulang dokumennya agar yakin.',
                },
                example: {
                    title: 'Satu klausul dalam perjanjian',
                    steps: [
                        'Sistem membaca perjanjian dan menandai jangka waktu pemberitahuan yang tampak lebih pendek dari standar.',
                        'Temuan terbuka tepat pada klausulnya, berdampingan dengan standar pembandingnya.',
                        'Satu nilai lain sulit terbaca pada hasil pindai, sehingga ditandai belum pasti dan tidak ditebak.',
                        'Penelaah menemukan pengecualian di lampiran, mengaitkannya dengan temuan, lalu mencatat keputusannya.',
                    ],
                },
                delivers: [
                    { title: 'Ekstraksi beserta sumber', body: 'Setiap nilai yang diambil tertaut ke halaman dan bagian asalnya.' },
                    { title: 'Penanda ketidakpastian', body: 'Nilai yang belum jelas diteruskan ke manusia. Ambang batasnya disepakati bersama Anda dan dapat diubah.' },
                    { title: 'Layar penelaahan', body: 'Penelaah mengonfirmasi, mengoreksi, atau menolak temuan. Alasannya tersimpan bersama versi dokumen.' },
                    { title: 'Kumpulan data evaluasi', body: 'Contoh dokumen dengan jawaban yang diharapkan, sehingga hasil dapat diukur sebelum dan sesudah perubahan.' },
                ],
                boundary: 'Sistem menyiapkan temuan. Manusia yang memutuskan artinya dan langkah selanjutnya.',
                cta: 'Diskusikan penelaahan dokumen',
            },
        },
    },
    {
        key: 'data_integration',
        slug: 'data-analytics',
        href: '/services/data-analytics',
        copy: {
            en: {
                name: 'Data & Systems Integration',
                summary:
                    'APIs, data pipelines and reconciliation, with exceptions handled in the open, tests you can repeat and data you can export.',
                description:
                    'APIs, data pipelines and reconciliation with exception handling, repeatable tests and export.',
                problem: {
                    title: 'Two systems disagree, and nobody owns the difference.',
                    body: 'Data moves between platforms through exports, scripts and manual uploads. Most rows arrive. The missing, duplicated and mismatched ones surface weeks later, in a report someone has already sent.',
                },
                example: {
                    title: 'A daily transaction file',
                    steps: [
                        'The file is checked on arrival. If the same file is sent twice, the second copy changes nothing.',
                        'Matched rows are recorded. Rows with a different amount are listed with both source values.',
                        'One person takes the exception, corrects it at the source and notes the reason.',
                        'The run ends with totals for received, matched, corrected and outstanding rows, ready to export.',
                    ],
                },
                delivers: [
                    { title: 'A working connection', body: 'An API, pipeline or import between the systems you name, with documented fields and formats.' },
                    { title: 'Exception handling', body: 'Rules for missing, duplicate and conflicting records, agreed before the first line of code.' },
                    { title: 'Repeatable tests', body: 'Sample records with expected results that both teams can run again after handover.' },
                    { title: 'Export and monitoring notes', body: 'Your data in an open format, and a description of what to watch and what to do when a run fails.' },
                ],
                boundary: 'You decide which system holds the correct value. The integration makes the disagreement visible.',
                cta: 'Discuss an integration',
            },
            id: {
                name: 'Integrasi Data dan Sistem',
                summary:
                    'API, alur data, dan rekonsiliasi dengan penanganan pengecualian yang jelas, pengujian yang dapat diulang, dan data yang dapat diekspor.',
                description:
                    'API, alur data, dan rekonsiliasi dengan penanganan pengecualian, pengujian yang dapat diulang, dan ekspor data.',
                problem: {
                    title: 'Dua sistem berbeda angka, dan tidak ada yang menangani selisihnya.',
                    body: 'Data berpindah antarplatform melalui ekspor, skrip, dan unggahan manual. Sebagian besar baris sampai. Data yang hilang, ganda, atau tidak cocok baru terlihat beberapa minggu kemudian, di laporan yang sudah terkirim.',
                },
                example: {
                    title: 'Berkas transaksi harian',
                    steps: [
                        'Berkas diperiksa saat diterima. Bila berkas yang sama terkirim dua kali, salinan kedua tidak mengubah apa pun.',
                        'Baris yang cocok dicatat. Baris dengan nilai berbeda ditampilkan bersama kedua nilai sumbernya.',
                        'Satu orang menangani pengecualian itu, memperbaikinya di sumber, dan mencatat alasannya.',
                        'Proses ditutup dengan jumlah baris yang diterima, cocok, diperbaiki, dan belum selesai, siap diekspor.',
                    ],
                },
                delivers: [
                    { title: 'Koneksi yang berfungsi', body: 'API, alur data, atau impor antara sistem yang Anda tentukan, dengan dokumentasi kolom dan format.' },
                    { title: 'Penanganan pengecualian', body: 'Aturan untuk data yang hilang, ganda, dan bertentangan, disepakati sebelum pengembangan dimulai.' },
                    { title: 'Pengujian yang dapat diulang', body: 'Contoh data dengan hasil yang diharapkan, dapat dijalankan kembali oleh kedua tim setelah serah terima.' },
                    { title: 'Ekspor dan catatan pemantauan', body: 'Data Anda dalam format terbuka, serta penjelasan tentang hal yang perlu dipantau dan langkah saat proses gagal.' },
                ],
                boundary: 'Anda menentukan sistem mana yang menyimpan nilai yang benar. Integrasi membuat perbedaannya terlihat.',
                cta: 'Diskusikan integrasi',
            },
        },
    },
];

/** The fourth service has its own page at /partners, with its own copy. */
const PARTNERSHIPS = {
    key: 'engineering_partnerships' as const,
    slug: 'engineering-partnerships',
    href: '/partners',
    copy: {
        en: {
            name: 'Engineering Partnerships',
            summary:
                'A defined deliverable within a larger project, coordinated with your delivery lead and handed over with tests and documentation.',
        },
        id: {
            name: 'Kemitraan Teknologi',
            summary:
                'Satu bagian yang jelas dari proyek yang lebih besar, dikoordinasikan dengan pemimpin proyek Anda dan diserahkan bersama hasil pengujian serta dokumentasi.',
        },
    },
};

const SUPPORTING_PAGES: Entry[] = [
    {
        slug: 'cloud-infrastructure',
        href: '/services/cloud-infrastructure',
        copy: {
            en: {
                name: 'Cloud Infrastructure',
                summary: 'Environments, deployment and recovery for the systems we build, documented so your team can run them.',
                description:
                    'Environments, deployment and recovery for the systems ScaleJade builds, documented so your team can run them.',
                problem: {
                    title: 'The system works, but only one person knows how to deploy it.',
                    body: 'Environments drift, settings live in someone’s notes and nobody has tried restoring a backup. The risk shows up on the day that person is away.',
                },
                example: {
                    title: 'A restore, tried before it is needed',
                    steps: [
                        'The environment is described in files that your team can read and review.',
                        'A new environment is created from those files, without manual steps.',
                        'Yesterday’s backup is restored into it and checked against known totals.',
                        'The steps, the time they took and any gaps are written down for your team.',
                    ],
                },
                delivers: [
                    { title: 'Reproducible environments', body: 'Infrastructure described in version-controlled files in your own account.' },
                    { title: 'A deployment path', body: 'Automated checks before release, and a documented way back if a release goes wrong.' },
                    { title: 'Backup and restore notes', body: 'What is backed up, how to restore it and when the procedure was last tried.' },
                    { title: 'Access and cost overview', body: 'Who can reach what, and which parts of the setup drive the bill.' },
                ],
                boundary: 'We support our projects with this work. We do not offer a round-the-clock operations desk.',
                cta: 'Discuss your environment',
            },
            id: {
                name: 'Infrastruktur Cloud',
                summary: 'Lingkungan, proses rilis, dan pemulihan untuk sistem yang kami bangun, didokumentasikan agar tim Anda dapat menjalankannya.',
                description:
                    'Lingkungan, proses rilis, dan pemulihan untuk sistem yang dibangun ScaleJade, didokumentasikan agar tim Anda dapat menjalankannya.',
                problem: {
                    title: 'Sistemnya berjalan, tetapi hanya satu orang yang tahu cara merilisnya.',
                    body: 'Lingkungan berubah tanpa catatan, pengaturan tersimpan di catatan pribadi, dan pemulihan cadangan belum pernah dicoba. Risikonya baru terasa saat orang tersebut tidak ada.',
                },
                example: {
                    title: 'Pemulihan yang dicoba sebelum dibutuhkan',
                    steps: [
                        'Lingkungan dijelaskan dalam berkas yang dapat dibaca dan ditinjau tim Anda.',
                        'Lingkungan baru dibuat dari berkas tersebut tanpa langkah manual.',
                        'Cadangan hari sebelumnya dipulihkan ke sana dan dicocokkan dengan jumlah yang sudah diketahui.',
                        'Langkah, durasi, dan kekurangannya dicatat untuk tim Anda.',
                    ],
                },
                delivers: [
                    { title: 'Lingkungan yang dapat dibuat ulang', body: 'Infrastruktur dalam berkas yang tersimpan di version control, di akun milik Anda.' },
                    { title: 'Jalur rilis', body: 'Pemeriksaan otomatis sebelum rilis dan cara kembali yang terdokumentasi bila rilis bermasalah.' },
                    { title: 'Catatan cadangan dan pemulihan', body: 'Apa yang dicadangkan, cara memulihkannya, dan kapan prosedurnya terakhir dicoba.' },
                    { title: 'Gambaran akses dan biaya', body: 'Siapa dapat mengakses apa, dan bagian mana yang paling memengaruhi tagihan.' },
                ],
                boundary: 'Pekerjaan ini mendukung proyek kami. Kami tidak menyediakan layanan operasional 24 jam.',
                cta: 'Diskusikan lingkungan Anda',
            },
        },
    },
    {
        slug: 'blockchain',
        href: '/services/blockchain',
        copy: {
            en: {
                name: 'Blockchain & Distributed Ledger',
                summary: 'Shared, tamper-evident records for parties who need to verify the same history independently.',
                description:
                    'Shared, tamper-evident records for parties who need to verify the same history independently.',
                problem: {
                    title: 'Several parties keep their own copy, and each copy tells a different story.',
                    body: 'When organizations exchange records without a shared history, every dispute begins with working out whose version is current. A ledger can help. Often a signed log or a well-designed database is enough, and we will say so.',
                },
                example: {
                    title: 'A document handed between three organizations',
                    steps: [
                        'The first organization records a fingerprint of the document. The document itself stays private.',
                        'The second confirms receipt, and the confirmation is added to the shared history.',
                        'The third compares its copy with the recorded fingerprint and sees that one page differs.',
                        'All three can check when the versions diverged without relying on one party’s database.',
                    ],
                },
                delivers: [
                    { title: 'A fit assessment', body: 'A written comparison of a ledger with simpler options for your case.' },
                    { title: 'A permissioned prototype', body: 'Defined participants, access rules and a small set of real workflows.' },
                    { title: 'Contract code with tests', body: 'Readable rules, test cases and known limitations. An independent audit is a separate step.' },
                    { title: 'Integration with your records', body: 'A link between the ledger and the systems your team already uses.' },
                ],
                boundary: 'Governance between the participants has to be agreed by the participants. The technology cannot settle it.',
                cta: 'Discuss shared records',
            },
            id: {
                name: 'Blockchain dan Buku Besar Terdistribusi',
                summary: 'Catatan bersama yang memperlihatkan setiap perubahan, untuk pihak yang perlu memverifikasi riwayat yang sama secara mandiri.',
                description:
                    'Catatan bersama yang memperlihatkan setiap perubahan, untuk pihak yang perlu memverifikasi riwayat yang sama secara mandiri.',
                problem: {
                    title: 'Beberapa pihak menyimpan salinannya sendiri, dan isinya berbeda-beda.',
                    body: 'Tanpa riwayat bersama, setiap perselisihan dimulai dengan mencari tahu versi siapa yang berlaku. Buku besar terdistribusi dapat membantu. Sering kali log bertanda tangan digital atau basis data yang dirancang baik sudah cukup, dan kami akan menyampaikannya.',
                },
                example: {
                    title: 'Dokumen yang berpindah di antara tiga organisasi',
                    steps: [
                        'Organisasi pertama mencatat sidik digital dokumen. Dokumennya sendiri tetap tertutup.',
                        'Organisasi kedua mengonfirmasi penerimaan, dan konfirmasi itu masuk ke riwayat bersama.',
                        'Organisasi ketiga mencocokkan salinannya dengan sidik tersebut dan melihat satu halaman berbeda.',
                        'Ketiganya dapat memeriksa kapan versinya mulai berbeda tanpa bergantung pada basis data satu pihak.',
                    ],
                },
                delivers: [
                    { title: 'Penilaian kecocokan', body: 'Perbandingan tertulis antara buku besar terdistribusi dan pilihan yang lebih sederhana untuk kasus Anda.' },
                    { title: 'Prototipe dengan akses terbatas', body: 'Peserta, aturan akses, dan sejumlah kecil alur kerja nyata yang sudah ditentukan.' },
                    { title: 'Kode kontrak beserta pengujian', body: 'Aturan yang mudah dibaca, kasus uji, dan batasan yang diketahui. Audit independen adalah tahap terpisah.' },
                    { title: 'Integrasi dengan data Anda', body: 'Penghubung antara buku besar dan sistem yang sudah dipakai tim Anda.' },
                ],
                boundary: 'Tata kelola antarpeserta harus disepakati oleh para peserta. Teknologi tidak dapat menggantikannya.',
                cta: 'Diskusikan catatan bersama',
            },
        },
    },
];

export type ServiceLink = { key?: ServiceKey; slug: string; href: string; name: string; summary: string };

const toLink = (locale: Locale) => (entry: { key?: ServiceKey; slug: string; href: string; copy: Record<Locale, { name: string; summary: string }> }): ServiceLink => ({
    key: entry.key,
    slug: entry.slug,
    href: entry.href,
    name: entry.copy[locale].name,
    summary: entry.copy[locale].summary,
});

/** The four commercial services, in display order. */
export const getServices = (locale: Locale): ServiceLink[] => [...SERVICE_PAGES, PARTNERSHIPS].map(toLink(locale));

/** Cloud and ledger work: supporting capabilities, not headline offers. */
export const getSupportingCapabilities = (locale: Locale): ServiceLink[] => SUPPORTING_PAGES.map(toLink(locale));

const DETAIL_PAGES = [...SERVICE_PAGES, ...SUPPORTING_PAGES];

/** Slugs served by /services/[slug]. */
export const SERVICE_SLUGS = DETAIL_PAGES.map((entry) => entry.slug);

export function getServicePage(slug: string, locale: Locale): (ServiceCopy & { key?: ServiceKey; supporting: boolean }) | undefined {
    const entry = DETAIL_PAGES.find((candidate) => candidate.slug === slug);
    if (!entry) return undefined;
    return { ...entry.copy[locale], key: entry.key, supporting: SUPPORTING_PAGES.includes(entry) };
}
