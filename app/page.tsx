"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowDown, ArrowUp, ArrowUpRight, BookOpen, Check, ChevronDown, ChevronUp, Clipboard, ExternalLink, FileText, Flag, HeartHandshake, Languages, LockKeyhole, Menu, Search, ShieldCheck, X } from "lucide-react";

type Hotline = { label:string; number:string; note:string; url?:string };
type Topic = { id:string; category:string; title:string; summary:string; whatLawSays:string; whatYouCanDo:string; sourceName:string; sourceUrl:string; hotlines?:Hotline[] };
type LocalizedContent = { name:string; note:string; topics:Topic[] };
type Country = { id:"Japan"|"United States"|"United Kingdom"|"Ireland"|"India"; flag:string; en:LocalizedContent; ja:LocalizedContent };

const CATEGORIES = ["All Topics","Age & Consent","School","Safety","Health","Work","Helplines"] as const;
type Category = (typeof CATEGORIES)[number];

const CATEGORY_LABELS: Record<Category, { en:string; ja:string }> = {
  "All Topics": { en:"All Topics", ja:"すべて" },
  "Age & Consent": { en:"Age & Consent", ja:"年齢・同意" },
  "School": { en:"School", ja:"学校" },
  "Safety": { en:"Safety", ja:"安全・被害対策" },
  "Health": { en:"Health", ja:"健康・身体" },
  "Work": { en:"Work", ja:"仕事・アルバイト" },
  "Helplines": { en:"Helplines", ja:"相談窓口" }
};

const COUNTRIES_DATA: Country[] = [
 {
  id:"Japan",
  flag:"🇯🇵",
  en:{
   name:"Japan",
   note:"National rules plus prefectural and school-level procedures may apply.",
   topics:[
    {id:"jp-age",category:"Age & Consent",title:"Age of majority & legal basics",summary:"Legal adulthood is generally 18. Some rules still distinguish people under 20 or under 18.",whatLawSays:"Japan lowered the age of majority from 20 to 18 in 2022. Separate age thresholds remain in other laws; for example, the Juvenile Act generally treats people under 20 as juveniles. Sexual-offence rules changed in 2023: the general age threshold is 16, with a close-in-age exception for some 13–15-year-olds.",whatYouCanDo:"Check the exact rule for the issue rather than assuming every right changes at 18. If a contract, school rule or family situation feels coercive, consult a local legal support service or trusted adult.",sourceName:"Ministry of Justice — Civil Code age of majority / Cabinet Public Relations",sourceUrl:"https://www.moj.go.jp/EN/MINJI/minji07_00218.html"},
    {id:"jp-school",category:"School",title:"Education & school protections",summary:"Compulsory education covers elementary and junior high school; bullying can be reported through school and local boards.",whatLawSays:"The Basic Act on Education and School Education Act provide the national framework. The Act for the Promotion of Measures to Prevent Bullying requires schools and local authorities to establish prevention and response systems.",whatYouCanDo:"Write down dates, messages and incidents; report to a homeroom teacher, school counsellor or principal. If the response is inadequate, contact the municipal or prefectural board of education. If you are in immediate danger, call emergency services.",sourceName:"MEXT — Bullying prevention measures",sourceUrl:"https://www.mext.go.jp/"},
    {id:"jp-safety",category:"Safety",title:"Personal safety & online harassment",summary:"Stalking, sexual violence and certain non-consensual image-sharing conduct can trigger criminal or protective laws.",whatLawSays:"Japan has laws addressing stalking and non-consensual intimate-image distribution, as well as criminal offences for sexual violence. The exact offence depends on the conduct, age, consent and circumstances.",whatYouCanDo:"Do not forward intimate images. Preserve URLs, account names and screenshots if safe; report content to the platform and seek specialist support. For non-emergency police advice use #9110; for immediate danger call 110.",sourceName:"National Police Agency — Police consultation #9110",sourceUrl:"https://www.gov-online.go.jp/kurashinosodan/list/fu_npsc.html"},
    {id:"jp-health",category:"Health",title:"Health & body autonomy",summary:"You can seek health information and support; confidentiality and consent rules depend on age, treatment and circumstances.",whatLawSays:"Medical providers have professional confidentiality duties. There is no single rule that makes every reproductive-health service confidential for every minor; consent, notification and billing practices can differ by service and provider.",whatYouCanDo:"Ask the clinic before sharing details: what stays confidential, what appears on insurance statements, and when a guardian must be involved. For sexual-violence support, #8891 connects to a one-stop support centre.",sourceName:"Cabinet Office — Sexual violence support centres",sourceUrl:"https://www.gender.go.jp/policy/no_violence/seibouryoku/consult.html"},
    {id:"jp-work",category:"Work",title:"Work & part-time job rights",summary:"Most regular work is restricted until the end of the first 31 March after turning 15; under-18 workers have extra protections.",whatLawSays:"The Labour Standards Act generally bars employment before the first 31 March after a person turns 15, with narrow authorised exceptions. Under-18 workers are protected by restrictions on hazardous work and working hours; overtime and late-night work are generally restricted.",whatYouCanDo:"Keep a copy of your schedule, payslips and messages. Ask the employer to explain hours and pay in writing. Contact a Labour Standards Inspection Office if you suspect a violation.",sourceName:"Ministry of Health, Labour and Welfare — Labour Standards Act",sourceUrl:"https://www.mhlw.go.jp/web/t_doc?dataId=73022000&dataType=0"},
    {id:"jp-help",category:"Helplines",title:"Verified emergency hotlines & legal support",summary:"Use emergency numbers for immediate danger and consultation lines for non-emergency support.",whatLawSays:"These are support and referral services, not a substitute for emergency response. Availability and language support can vary.",whatYouCanDo:"If danger is immediate, call 110 (police) or 119 (fire/ambulance). For non-emergency police consultation use #9110. For child protection call 189. For sexual violence support call #8891. For Yorisoi Hotline, confirm language/menu availability before relying on it.",sourceName:"Government of Japan — official consultation directory",sourceUrl:"https://www.gov-online.go.jp/kurashinosodan/",hotlines:[{label:"Police emergency",number:"110",note:"Immediate police response"},{label:"Ambulance / fire",number:"119",note:"Medical or fire emergency"},{label:"Police consultation",number:"#9110",note:"Non-emergency police advice",url:"https://www.gov-online.go.jp/kurashinosodan/list/fu_npsc.html"},{label:"Child Guidance Centre",number:"189",note:"Child safety and protection",url:"https://www.cfa.go.jp/"},{label:"Sexual violence support",number:"#8891",note:"One-stop support centre",url:"https://www.gender.go.jp/policy/no_violence/seibouryoku/consult.html"},{label:"Yorisoi Hotline",number:"0120-279-338",note:"General support; menu options include foreign languages",url:"https://www.since2011.net/yorisoi/"}]}
   ]
  },
  ja:{
   name:"日本",
   note:"国の法令に加えて、都道府県や学校・自治体のルールや手続きが関係する場合があります。",
   topics:[
    {id:"jp-age",category:"Age & Consent",title:"成人年齢と法的な基本ルール",summary:"民法上の成人年齢は原則18歳です。20歳未満や18歳未満を対象とする別々の基準も残っています。",whatLawSays:"日本では2022年に成人年齢が20歳から18歳に引き下げられました。一方で、少年法では原則20歳未満を少年とするなど、法律ごとに年齢基準が異なります。性犯罪に関する規定も2023年に改正され、原則の同意年齢は16歳で、13〜15歳には年齢差要件などの例外規定があります。",whatYouCanDo:"18歳になればすべての権利が同じように変わると思い込まず、問題ごとに該当するルールを確認してください。契約や校則、家庭内の状況に強い圧力や不安がある場合は、公的な相談窓口や信頼できる大人に相談しましょう。",sourceName:"法務省 — 民法（成年年齢引き下げ） / 政府広報オンライン",sourceUrl:"https://www.moj.go.jp/EN/MINJI/minji07_00218.html"},
    {id:"jp-school",category:"School",title:"教育と学校での保護",summary:"義務教育は小・中学校が対象です。いじめなどは学校や教育委員会に相談・報告できます。",whatLawSays:"教育基本法や学校教育法が教育の基本を定めています。また、いじめ防止対策推進法により、学校や自治体は防止・早期発見・対応の仕組みを整えることが求められています。",whatYouCanDo:"日時やメッセージ、出来事の記録を残し、担任・スクールカウンセラー・校長などに相談・報告してください。対応が不十分だと感じるときは、市区町村や都道府県の教育委員会に相談できます。緊急の危険がある場合は救急や警察に連絡してください。",sourceName:"文部科学省 — いじめ防止対策",sourceUrl:"https://www.mext.go.jp/"},
    {id:"jp-safety",category:"Safety",title:"身の安全とオンライン上の嫌がらせ",summary:"ストーカー行為、性暴力、同意のない性的画像の共有などは、刑事罰や保護の対象となる場合があります。",whatLawSays:"日本にはストーカー規制法や、性的姿態等撮影・提供等処罰法（同意のない性的画像の提供など）、性犯罪に関する刑法の規定があります。該当する罪や手続きは行為の内容、年齢、同意の有無、状況によって異なります。",whatYouCanDo:"性的画像は絶対に転送・拡散しないでください。安全が確保できる範囲でURL、アカウント名、スクリーンショットなどを記録し、プラットフォームへの通報や専門窓口への相談を検討してください。緊急でない警察相談は #9110、緊急時は 110 にかけてください。",sourceName:"警察庁 — 警察相談専用電話 #9110",sourceUrl:"https://www.gov-online.go.jp/kurashinosodan/list/fu_npsc.html"},
    {id:"jp-health",category:"Health",title:"健康と心身の自己決定",summary:"健康に関する情報や支援を求めることはできますが、秘密保持や同意の扱いは年齢や診療内容、状況によって異なります。",whatLawSays:"医療従事者には守秘義務がありますが、未成年者のすべてのリプロダクティブ・ヘルス（性と生殖に関する健康）の診療が必ず秘密にされるという単一のルールはありません。同意や保護者連絡、請求・明細の扱いは医療機関やサービスによって異なります。",whatYouCanDo:"詳しい話をする前に医療機関へ、何が秘密として守られるか、健康保険の利用明細にどう表示されるか、保護者の関与が必要になる条件などを確認してください。性被害に関する相談は #8891 でワンストップ支援センターにつながります。",sourceName:"内閣府 — 性犯罪・性暴力被害者のためのワンストップ支援センター",sourceUrl:"https://www.gender.go.jp/policy/no_violence/seibouryoku/consult.html"},
    {id:"jp-work",category:"Work",title:"仕事・アルバイトの権利",summary:"原則として満15歳に達した日以後の最初の3月31日（中学卒業後）までは就労が制限され、18歳未満には特別な保護があります。",whatLawSays:"労働基準法では、原則として満15歳に達した日以後の最初の3月31日が終了するまでは児童を労働者として使用できないと定められています（限定的な例外あり）。18歳未満の年少者には危険有害業務の制限や労働時間の制限があり、原則として時間外労働や深夜業は制限されます。",whatYouCanDo:"シフト表や給与明細、連絡の履歴を手元に控えましょう。労働時間や賃金について書面等で説明を求め、違反が疑われる場合は労働基準監督署に相談してください。",sourceName:"厚生労働省 — 労働基準法",sourceUrl:"https://www.mhlw.go.jp/web/t_doc?dataId=73022000&dataType=0"},
    {id:"jp-help",category:"Helplines",title:"確認済みの緊急通報・相談窓口",summary:"差し迫った危険があるときは緊急通報番号へ、緊急でない相談は各種相談窓口を利用してください。",whatLawSays:"これらは支援や関係機関へのつなぎを行う窓口であり、緊急出動の代わりとなるものではありません。受付時間や対応言語は窓口によって異なります。",whatYouCanDo:"差し迫った危険がある場合は 110（警察）または 119（消防・救急）へ。緊急でない警察への相談は #9110、児童虐待・子どもに関する相談は 189、性犯罪・性暴力被害の相談は #8891 を利用できます。よりそいホットラインを利用する際は対応言語や案内メニューを確認してください。",sourceName:"政府広報オンライン — 相談窓口一覧",sourceUrl:"https://www.gov-online.go.jp/kurashinosodan/",hotlines:[{label:"警察（緊急）",number:"110",note:"緊急の警察通報"},{label:"救急・消防",number:"119",note:"救急車・消防の緊急通報"},{label:"警察相談専用電話",number:"#9110",note:"緊急でない警察への相談",url:"https://www.gov-online.go.jp/kurashinosodan/list/fu_npsc.html"},{label:"児童相談所虐待対応ダイヤル",number:"189",note:"子どもの安全・虐待相談",url:"https://www.cfa.go.jp/"},{label:"性犯罪・性暴力被害相談",number:"#8891",note:"ワンストップ支援センター",url:"https://www.gender.go.jp/policy/no_violence/seibouryoku/consult.html"},{label:"よりそいホットライン",number:"0120-279-338",note:"各種生活・悩み相談（多言語案内あり）",url:"https://www.since2011.net/yorisoi/"}]}
   ]
  }
 },
 {
  id:"United States",
  flag:"🇺🇸",
  en:{
   name:"United States",
   note:"Many rights and services vary by state; check local law and the relevant school or agency.",
   topics:[
    {id:"us-age",category:"Age & Consent",title:"Age of majority & legal basics",summary:"Age of majority is 18 in most states, but a small number use a different age or special rules.",whatLawSays:"The age of majority is set mainly by state law, commonly 18. Consent, medical confidentiality, emancipation and contract rules can use different age thresholds, and state laws differ significantly.",whatYouCanDo:"Identify your state before relying on an age rule. For a specific issue, consult a state legal-aid provider or official state government page.",sourceName:"USA.gov — State and local governments",sourceUrl:"https://www.usa.gov/state-governments"},
    {id:"us-school",category:"School",title:"Education & school protections",summary:"Title IX prohibits sex discrimination in federally funded education programs, subject to current law and exceptions.",whatLawSays:"Title IX prohibits discrimination based on sex in education programs and activities receiving federal financial assistance. Schools have procedures for addressing complaints; the scope and applicable regulations can change through litigation and agency action.",whatYouCanDo:"Ask for the school’s Title IX coordinator and written complaint procedure. Keep records and consider contacting the U.S. Department of Education Office for Civil Rights.",sourceName:"U.S. Department of Education — Title IX",sourceUrl:"https://www.ed.gov/laws-and-policy/civil-rights-laws/title-ix-and-sex-discrimination"},
    {id:"us-safety",category:"Safety",title:"Personal safety & online harassment",summary:"Stalking, threats and intimate-image abuse may be covered by state and federal laws; definitions vary.",whatLawSays:"Federal and state laws address stalking, harassment, domestic violence and certain non-consensual intimate images. The precise legal route depends on the content, age, platform and state.",whatYouCanDo:"Save evidence only if safe, report content to the platform, and contact local law enforcement or a victim-support service. Do not repost or redistribute intimate content.",sourceName:"U.S. Department of Justice — Office on Violence Against Women",sourceUrl:"https://www.justice.gov/ovw"},
    {id:"us-health",category:"Health",title:"Health & body autonomy",summary:"Minor consent and confidential care rules vary by state and by type of service.",whatLawSays:"States determine many rules for minors’ consent to sexual and reproductive healthcare, mental-health services and parental notification. Federal privacy rules may protect health information but have exceptions.",whatYouCanDo:"Ask the clinic what information is confidential, whether a parent or guardian must be notified, and how insurance billing appears. Use a state health department or legal-aid source for the current local rule.",sourceName:"HHS — HIPAA and reproductive health care privacy",sourceUrl:"https://www.hhs.gov/hipaa/for-professionals/special-topics/reproductive-health/index.html"},
    {id:"us-work",category:"Work",title:"Work & part-time job rights",summary:"Federal child-labor rules limit hours and hazardous work; states may provide stronger protections.",whatLawSays:"Under the Fair Labor Standards Act, non-agricultural work is generally permitted from age 14 with limits for 14–15-year-olds. Hazardous occupations are restricted for people under 18. State rules may be stricter.",whatYouCanDo:"Check both federal and state rules before accepting shifts. Keep your schedule and pay records; contact the U.S. Department of Labor Wage and Hour Division for help.",sourceName:"U.S. Department of Labor — YouthRules!",sourceUrl:"https://www.dol.gov/agencies/whd/youthrules"},
    {id:"us-help",category:"Helplines",title:"Verified emergency hotlines & legal support",summary:"If you are in immediate danger call 911. Crisis and domestic-violence support is also available.",whatLawSays:"Helplines offer crisis support and referrals; they are not emergency dispatch. Texting and chat options may be safer where speaking is not possible.",whatYouCanDo:"Call 911 for immediate danger. Call or text 988 for mental-health crisis support. The National Domestic Violence Hotline offers call, text and chat support. Check service availability and privacy information before contacting.",sourceName:"988 Lifeline and National Domestic Violence Hotline",sourceUrl:"https://988lifeline.org/",hotlines:[{label:"Emergency services",number:"911",note:"Immediate danger"},{label:"988 Lifeline",number:"988",note:"Call or text for crisis support",url:"https://988lifeline.org/"},{label:"National Domestic Violence Hotline",number:"1-800-799-7233",note:"Call; text START to 88788",url:"https://www.thehotline.org/"}]}
   ]
  },
  ja:{
   name:"アメリカ合衆国",
   note:"多くの権利や支援制度は州ごとに異なります。お住まいの州の法令や学校・関係機関をご確認ください。",
   topics:[
    {id:"us-age",category:"Age & Consent",title:"成人年齢と法的な基本ルール",summary:"多くの州で成人年齢は18歳ですが、一部の州では異なる年齢や特別な規定が適用されます。",whatLawSays:"成人年齢は主に州法で定められ、18歳が一般的です。同意能力、医療情報の秘密保持、未成年者の独立（エマンシペーション）、契約などについては別の年齢基準が使われることがあり、州ごとの差も大きいです。",whatYouCanDo:"年齢に関するルールを確認する前に、まずご自身の州を特定してください。具体的な問題については、州のリーガルエイド（法律扶助）や公式の州政府サイトに相談しましょう。",sourceName:"USA.gov — 州・地方政府案内",sourceUrl:"https://www.usa.gov/state-governments"},
    {id:"us-school",category:"School",title:"教育と学校での保護",summary:"タイトルIX（Title IX）は、連邦資金を受ける教育プログラムにおける性別による差別を禁止しています（現行法や例外規定の適用あり）。",whatLawSays:"タイトルIXは、連邦財政支援を受ける教育プログラムや活動における性別に基づく差別を禁じています。学校には苦情・申し立てに対応する手続きがありますが、適用範囲や規則は訴訟や行政対応により変わることがあります。",whatYouCanDo:"学校の Title IX コーディネーター（担当者）と苦情申し立ての手順書面を確認してください。記録を残し、米国教育省公民権局（OCR）への相談も検討しましょう。",sourceName:"米国教育省 — Title IX",sourceUrl:"https://www.ed.gov/laws-and-policy/civil-rights-laws/title-ix-and-sex-discrimination"},
    {id:"us-safety",category:"Safety",title:"身の安全とオンライン上の嫌がらせ",summary:"ストーカー行為、脅迫、同意のない性的画像の被害は、州法や連邦法の対象となる場合があります（定義は異なります）。",whatLawSays:"連邦法および州法は、ストーカー、ハラスメント、ドメスティックバイオレンス、同意のない性的画像の扱いなどに対応しています。具体的な法的手段はコンテンツ内容、年齢、プラットフォーム、州によって異なります。",whatYouCanDo:"安全が確保できる場合のみ証拠を保存し、プラットフォームへ通報したうえで、地域の警察や被害者支援窓口に連絡してください。性的画像の再投稿や転送は行わないでください。",sourceName:"米国司法省 — 対女性暴力局（OVW）",sourceUrl:"https://www.justice.gov/ovw"},
    {id:"us-health",category:"Health",title:"健康と心身の自己決定",summary:"未成年の同意や秘密保持のルールは、州および医療・支援サービスの種類によって異なります。",whatLawSays:"性的・生殖に関する医療やメンタルヘルス支援への未成年の同意や保護者通知のルールの多くは州が定めています。連邦のプライバシー規則が健康情報を保護する場合もありますが、例外もあります。",whatYouCanDo:"医療機関に、どの情報が秘密として守られるか、保護者や後見人への通知が必要か、保険の請求明細にどう記載されるかを確認してください。最新の地域ルールは州保健局や法律扶助の情報で確認しましょう。",sourceName:"米国保健福祉省（HHS） — HIPAAと生殖医療プライバシー",sourceUrl:"https://www.hhs.gov/hipaa/for-professionals/special-topics/reproductive-health/index.html"},
    {id:"us-work",category:"Work",title:"仕事・アルバイトの権利",summary:"連邦の児童労働法は労働時間や危険業務を制限しており、州によってはより厳しい保護規定があります。",whatLawSays:"公正労働基準法（FLSA）に基づき、非農業分野の就労は14〜15歳への制限付きで原則14歳から認められています。18歳未満には危険業務の制限があり、州法がより厳しい基準を設けている場合もあります。",whatYouCanDo:"シフトに入る前に連邦と州の両方のルールを確認してください。勤務予定と給与の記録を残し、必要に応じて米国労働省賃金時間局（WHD）に相談しましょう。",sourceName:"米国労働省 — YouthRules!",sourceUrl:"https://www.dol.gov/agencies/whd/youthrules"},
    {id:"us-help",category:"Helplines",title:"確認済みの緊急通報・相談窓口",summary:"差し迫った危険がある場合は 911 へ通報してください。危機相談やDV支援の窓口もあります。",whatLawSays:"相談窓口は危機対応の相談や機関紹介を行うものであり、緊急出動の代わりではありません。声を出せない状況ではテキストやチャットが安全な場合があります。",whatYouCanDo:"差し迫った危険があるときは 911 へ。メンタルヘルスの危機相談は 988 に電話またはテキストで連絡できます。全米DVホットライン（National Domestic Violence Hotline）は電話・テキスト・チャットに対応しています。利用前に受付状況やプライバシー案内を確認してください。",sourceName:"988 Lifeline / National Domestic Violence Hotline",sourceUrl:"https://988lifeline.org/",hotlines:[{label:"緊急通報",number:"911",note:"差し迫った危険がある場合"},{label:"988 ライフライン",number:"988",note:"危機相談（電話またはテキスト）",url:"https://988lifeline.org/"},{label:"全米DVホットライン",number:"1-800-799-7233",note:"電話／88788へ「START」とテキスト送信",url:"https://www.thehotline.org/"}]}
   ]
  }
 },
 {
  id:"United Kingdom",
  flag:"🇬🇧",
  en:{
   name:"United Kingdom",
   note:"Some rules and services differ across England, Wales, Scotland and Northern Ireland.",
   topics:[
    {id:"uk-age",category:"Age & Consent",title:"Age of majority & legal basics",summary:"The age of majority is generally 18, but specific rights and age thresholds differ.",whatLawSays:"In most contexts, 18 is the age of legal adulthood. Separate rules apply to voting, medical consent, sexual consent, education and employment; the details can differ across UK nations.",whatYouCanDo:"Check the nation-specific government guidance (England, Wales, Scotland or Northern Ireland) for the exact issue.",sourceName:"GOV.UK — Guidance and services",sourceUrl:"https://www.gov.uk/"},
    {id:"uk-school",category:"School",title:"Education & school protections",summary:"The Equality Act 2010 protects against sex discrimination and harassment in many education settings.",whatLawSays:"The Equality Act 2010 prohibits discrimination and harassment related to protected characteristics, including sex, in covered settings. School complaint and safeguarding procedures also apply.",whatYouCanDo:"Record what happened and report it to a teacher, safeguarding lead or headteacher. If unresolved, use the school’s formal complaints process and the relevant local education authority route.",sourceName:"Equality Act 2010 — legislation.gov.uk",sourceUrl:"https://www.legislation.gov.uk/ukpga/2010/15/contents"},
    {id:"uk-safety",category:"Safety",title:"Personal safety & online harassment",summary:"Stalking, domestic abuse and image-based sexual abuse may be criminal offences.",whatLawSays:"UK laws cover stalking, harassment, domestic abuse and certain intimate-image offences. The exact offence and reporting route depend on the conduct and UK nation.",whatYouCanDo:"If in immediate danger call 999. For non-emergency police contact call 101. Preserve messages and URLs if safe, and use specialist support services for advice.",sourceName:"GOV.UK — Report domestic abuse",sourceUrl:"https://www.gov.uk/report-domestic-abuse"},
    {id:"uk-health",category:"Health",title:"Health & body autonomy",summary:"Young people can access confidential health advice, but confidentiality has safeguarding limits.",whatLawSays:"In England, young people who are assessed as competent may consent to medical treatment. Confidentiality can be overridden where there is a serious safeguarding concern. Devolved health systems have their own guidance.",whatYouCanDo:"Ask the clinician to explain confidentiality and its limits before sharing sensitive information. NHS services and sexual-health clinics can explain local options.",sourceName:"NHS — Confidentiality and young people",sourceUrl:"https://www.nhs.uk/"},
    {id:"uk-work",category:"Work",title:"Work & part-time job rights",summary:"Children can usually work part-time from 14, sometimes 13 under local rules; young workers have extra protections.",whatLawSays:"In the UK, children can generally work part-time from 14, with some local-authority exceptions from 13. Full-time work is restricted until school-leaving age; young workers have limits on hours and hazardous work.",whatYouCanDo:"Ask your local council about child-employment permits and permitted hours. Keep written records of shifts and pay; consult official HSE guidance if work seems unsafe.",sourceName:"GOV.UK — Child employment",sourceUrl:"https://www.gov.uk/child-employment"},
    {id:"uk-help",category:"Helplines",title:"Verified emergency hotlines & legal support",summary:"Emergency 999; Childline and specialist domestic-abuse support are free services.",whatLawSays:"These services provide emergency response, listening support or specialist referrals. A helpline is not a replacement for emergency services.",whatYouCanDo:"Call 999 if you are in immediate danger. Children and young people can call Childline. For domestic abuse, Refuge’s National Domestic Abuse Helpline is free and open 24/7 in England.",sourceName:"GOV.UK — Report domestic abuse / Childline",sourceUrl:"https://www.gov.uk/report-domestic-abuse",hotlines:[{label:"Emergency services",number:"999",note:"Immediate danger"},{label:"Police non-emergency",number:"101",note:"Non-emergency police contact"},{label:"Childline",number:"0800 1111",note:"Children and young people",url:"https://www.childline.org.uk/"},{label:"National Domestic Abuse Helpline",number:"0808 2000 247",note:"Free, 24/7 in England",url:"https://www.nationaldahelpline.org.uk/"}]}
   ]
  },
  ja:{
   name:"イギリス",
   note:"イングランド、ウェールズ、スコットランド、北アイルランドで一部のルールや窓口が異なります。",
   topics:[
    {id:"uk-age",category:"Age & Consent",title:"成人年齢と法的な基本ルール",summary:"多くの場面で成人年齢は18歳ですが、個別の権利や年齢基準は異なります。",whatLawSays:"多くの場合、18歳が法的な成人年齢とされています。投票、医療同意、性的同意、教育、就労などには別々のルールがあり、英国を構成する各地域によって詳細が異なることがあります。",whatYouCanDo:"該当する問題について、イングランド、ウェールズ、スコットランド、北アイルランドなど各地域の公的案内を確認してください。",sourceName:"GOV.UK — 公的案内とサービス",sourceUrl:"https://www.gov.uk/"},
    {id:"uk-school",category:"School",title:"教育と学校での保護",summary:"2010年平等法は、多くの教育環境において性別による差別やハラスメントから保護しています。",whatLawSays:"2010年平等法は、対象となる場において性別などの保護特性に基づく差別やハラスメントを禁止しています。学校の苦情処理やセーフガーディング（安全確保・虐待防止）の手続きも適用されます。",whatYouCanDo:"起きた出来事を記録し、教員、セーフガーディング担当者、または校長に報告してください。解決しない場合は、学校の正式な苦情手続きや地域の教育当局の窓口を利用しましょう。",sourceName:"Equality Act 2010 — legislation.gov.uk",sourceUrl:"https://www.legislation.gov.uk/ukpga/2010/15/contents"},
    {id:"uk-safety",category:"Safety",title:"身の安全とオンライン上の嫌がらせ",summary:"ストーカー行為、ドメスティックバイオレンス、性的画像に関する被害は刑事犯罪となる場合があります。",whatLawSays:"英国の法令はストーカー、ハラスメント、ドメスティックバイオレンス、同意のない性的画像に関する犯罪などを扱っています。具体的な罪名や通報先は行為内容や地域によって異なります。",whatYouCanDo:"差し迫った危険がある場合は 999 へ。緊急でない警察への連絡は 101 へかけてください。安全が確保できる範囲でメッセージやURLを保存し、専門の支援機関に相談しましょう。",sourceName:"GOV.UK — DV被害の通報・相談",sourceUrl:"https://www.gov.uk/report-domestic-abuse"},
    {id:"uk-health",category:"Health",title:"健康と心身の自己決定",summary:"若者も秘密を守られた健康相談を利用できますが、セーフガーディング上の例外があります。",whatLawSays:"イングランドでは、判断能力があると認められた若者は医療行為に同意できる場合があります。ただし、深刻なセーフガーディング上の懸念がある場合は秘密保持が優先されないことがあります。各地域の保健制度には独自の案内があります。",whatYouCanDo:"機微な情報を伝える前に、医療従事者に秘密保持の範囲と例外について説明を求めてください。NHS（国民保健サービス）や性健康クリニックで地域の案内を確認できます。",sourceName:"NHS — 若者と秘密保持",sourceUrl:"https://www.nhs.uk/"},
    {id:"uk-work",category:"Work",title:"仕事・アルバイトの権利",summary:"原則として14歳からパート就労が可能（地域の規定で13歳からの例外あり）で、年少労働者には追加の保護があります。",whatLawSays:"英国では、自治体の例外規定がある場合を除き、原則14歳からパートタイム就労が可能です。フルタイム就労は義務教育修了年齢まで制限され、年少者には労働時間や危険業務の制限があります。",whatYouCanDo:"就労許可や労働時間の上限について地域の自治体（ローカル・カウンシル）に確認してください。シフトと給与の記録を書き留め、安全面に不安がある場合はHSE（安全衛生庁）の公式案内も参照しましょう。",sourceName:"GOV.UK — 年少者の就労（Child employment）",sourceUrl:"https://www.gov.uk/child-employment"},
    {id:"uk-help",category:"Helplines",title:"確認済みの緊急通報・相談窓口",summary:"緊急時は 999。チャイルドライン（Childline）やDV支援窓口は無料で利用できます。",whatLawSays:"これらの窓口は緊急対応、傾聴支援、専門機関へのつなぎを提供するものであり、緊急通報サービスの代わりとなるものではありません。",whatYouCanDo:"差し迫った危険がある場合は 999 へ。子どもや若者はチャイルドラインに電話できます。DVについては、Refuge の National Domestic Abuse Helpline がイングランドで24時間365日・無料で利用できます。",sourceName:"GOV.UK / Childline",sourceUrl:"https://www.gov.uk/report-domestic-abuse",hotlines:[{label:"緊急通報",number:"999",note:"差し迫った危険がある場合"},{label:"警察（緊急以外）",number:"101",note:"緊急でない警察への連絡"},{label:"Childline（チャイルドライン）",number:"0800 1111",note:"子ども・若者向け相談",url:"https://www.childline.org.uk/"},{label:"National Domestic Abuse Helpline",number:"0808 2000 247",note:"イングランドで無料・24時間対応",url:"https://www.nationaldahelpline.org.uk/"}]}
   ]
  }
 },
  {
  id:"Ireland",
  flag:"🇮🇪",
  en:{
   name:"Ireland",
   note:"This summary refers to the Republic of Ireland; Northern Ireland follows UK law and services.",
   topics:[
    {id:"ie-age",category:"Age & Consent",title:"Age of majority & legal basics",summary:"The age of majority is 18; specific consent and youth-protection rules may use different thresholds.",whatLawSays:"The Age of Majority Act 1985 sets 18 as the age of majority. Other laws set separate rules for consent, child protection, education and employment.",whatYouCanDo:"Check the law relevant to the specific decision. Citizens Information and the Legal Aid Board can help explain options.",sourceName:"Irish Statute Book — Age of Majority Act 1985",sourceUrl:"https://www.irishstatutebook.ie/eli/1985/act/2/enacted/en/html"},
    {id:"ie-school",category:"School",title:"Education & school protections",summary:"Schools must follow child-protection and anti-bullying procedures; students can use school and external complaint routes.",whatLawSays:"The Education Act 1998 provides the statutory framework for education. Department of Education anti-bullying procedures set expectations for schools to prevent and address bullying, including cyberbullying.",whatYouCanDo:"Report the incident to a teacher or principal and ask for the school’s anti-bullying policy. If you are not satisfied, follow the school’s complaints process and seek advice from the Ombudsman for Children.",sourceName:"Department of Education — Anti-bullying procedures",sourceUrl:"https://www.gov.ie/en/department-of-education/"},
    {id:"ie-safety",category:"Safety",title:"Personal safety & online harassment",summary:"Domestic abuse, harassment and certain image-based abuse are addressed by Irish criminal law.",whatLawSays:"Irish law criminalises harassment and stalking-related conduct and includes offences relating to the non-consensual distribution of intimate images under Coco’s Law. Domestic violence protections are also available through the courts.",whatYouCanDo:"If in immediate danger call 112 or 999. Preserve evidence if safe and contact An Garda Síochána or a specialist support service.",sourceName:"Citizens Information — Domestic violence",sourceUrl:"https://www.citizensinformation.ie/en/birth-family-relationships/separation-and-divorce/domestic-violence/"},
    {id:"ie-health",category:"Health",title:"Health & body autonomy",summary:"Young people can seek health information; consent and confidentiality depend on age and circumstances.",whatLawSays:"The general age of consent to medical treatment is 16 in Ireland, subject to statutory and clinical context. Confidentiality may be limited where a child-protection concern arises.",whatYouCanDo:"Ask the GP or clinic to explain consent, confidentiality and any safeguarding limits. HSE sexual-health services can provide current information and referrals.",sourceName:"HSE — Sexual health",sourceUrl:"https://www.sexualwellbeing.ie/"},
    {id:"ie-work",category:"Work",title:"Work & part-time job rights",summary:"Regular full-time work is generally not allowed under 16; light work is permitted for some 14–15-year-olds.",whatLawSays:"The Protection of Young Persons (Employment) Act 1996 limits hours and types of work for under-18s. Young people aged 16–17 may work up to 8 hours per day and 40 hours per week, with night-work restrictions and rest breaks.",whatYouCanDo:"Keep your rota and payslips. Check permitted hours and breaks with Citizens Information or the Workplace Relations Commission; raise concerns with your employer in writing where safe.",sourceName:"Citizens Information — Young people at work",sourceUrl:"https://www.citizensinformation.ie/en/employment/starting-work-and-changing-job/young-people-at-work/working-hours-rest-breaks-young-people/"},
    {id:"ie-help",category:"Helplines",title:"Verified emergency hotlines & legal support",summary:"Call 112 or 999 for emergencies; Childline and Women’s Aid offer specialist support.",whatLawSays:"Helplines offer confidential support and referrals subject to safeguarding policies. If a child is at risk, services may need to involve child-protection authorities.",whatYouCanDo:"Call 112/999 for immediate danger. Childline is available by phone and online chat. Women’s Aid operates a 24-hour national freephone helpline.",sourceName:"Women’s Aid Ireland / Childline",sourceUrl:"https://www.womensaid.ie/are-you-in-immediate-danger/",hotlines:[{label:"Emergency services",number:"112",note:"Also 999; immediate danger"},{label:"Childline",number:"1800 66 66 66",note:"Free support for children and young people",url:"https://www.childline.ie/"},{label:"Women’s Aid",number:"1800 341 900",note:"24/7 national freephone helpline",url:"https://www.womensaid.ie/"}]}
   ]
  },
  ja:{
   name:"アイルランド",
   note:"この内容はアイルランド共和国に関するものです。北アイルランドには英国の法令・制度が適用されます。",
   topics:[
    {id:"ie-age",category:"Age & Consent",title:"成人年齢と法的な基本ルール",summary:"成人年齢は18歳ですが、同意や若者保護に関する個別の規定では異なる年齢基準が使われることがあります。",whatLawSays:"1985年成人年齢法（Age of Majority Act 1985）は18歳を成人年齢としています。同意、児童保護、教育、就労については別の法律でそれぞれルールが定められています。",whatYouCanDo:"具体的な判断に関わる法律を確認してください。Citizens Information（市民情報サービス）や Legal Aid Board（法律扶助委員会）で制度の説明を受けられます。",sourceName:"Irish Statute Book — Age of Majority Act 1985",sourceUrl:"https://www.irishstatutebook.ie/eli/1985/act/2/enacted/en/html"},
    {id:"ie-school",category:"School",title:"教育と学校での保護",summary:"学校は児童保護およびいじめ防止の手続きに従う必要があり、校内や外部の相談・苦情ルートを利用できます。",whatLawSays:"1998年教育法が教育の法的枠組みを定めています。教育省のいじめ防止手続きでは、サイバーいじめを含むいじめの予防と対応について学校に求められる基準が示されています。",whatYouCanDo:"出来事を教員や校長に報告し、学校のいじめ防止ポリシーを確認してください。対応に納得できない場合は、学校の苦情手続きを進め、Ombudsman for Children（子どもオンブズマン）への相談も検討しましょう。",sourceName:"教育省 — いじめ防止手続き",sourceUrl:"https://www.gov.ie/en/department-of-education/"},
    {id:"ie-safety",category:"Safety",title:"身の安全とオンライン上の嫌がらせ",summary:"ドメスティックバイオレンス、ハラスメント、同意のない性的画像の共有などはアイルランドの刑法で扱われます。",whatLawSays:"アイルランド法ではハラスメントやストーカー行為が犯罪とされており、Coco's Law（ココ法）の下で同意のない性的画像の拡散に関する犯罪も規定されています。裁判所を通じたDV保護措置もあります。",whatYouCanDo:"差し迫った危険がある場合は 112 または 999 へ。安全が確保できる範囲で証拠を保存し、警察（An Garda Síochána）や専門の支援機関に連絡してください。",sourceName:"Citizens Information — ドメスティックバイオレンス",sourceUrl:"https://www.citizensinformation.ie/en/birth-family-relationships/separation-and-divorce/domestic-violence/"},
    {id:"ie-health",category:"Health",title:"健康と心身の自己決定",summary:"若者も健康情報を求めることができますが、同意や秘密保持は年齢や状況によって異なります。",whatLawSays:"アイルランドにおける医療行為への一般的な同意年齢は16歳ですが、法令や診療状況によって異なります。児童保護上の懸念が生じる場合、秘密保持が制限されることがあります。",whatYouCanDo:"GP（家庭医）やクリニックに、同意や秘密保持、セーフガーディング上の制限について説明を求めてください。HSE（保健庁）の性健康サービスで最新情報や紹介を受けられます。",sourceName:"HSE — 性健康情報",sourceUrl:"https://www.sexualwellbeing.ie/"},
    {id:"ie-work",category:"Work",title:"仕事・アルバイトの権利",summary:"16歳未満の一般的なフルタイム就労は認められず、14〜15歳には一定の軽労働が認められています。",whatLawSays:"1996年若年者雇用保護法（Protection of Young Persons (Employment) Act 1996）は18歳未満の労働時間や職種を制限しています。16〜17歳は1日最大8時間・週最大40時間までとされ、深夜労働の制限や休憩規定があります。",whatYouCanDo:"勤務表（ロタ）や給与明細を保管してください。認められた労働時間や休憩については Citizens Information や Workplace Relations Commission（労使関係委員会）で確認し、安全であれば雇用主に書面で疑問を伝えましょう。",sourceName:"Citizens Information — 若者の就労",sourceUrl:"https://www.citizensinformation.ie/en/employment/starting-work-and-changing-job/young-people-at-work/working-hours-rest-breaks-young-people/"},
    {id:"ie-help",category:"Helplines",title:"確認済みの緊急通報・相談窓口",summary:"緊急時は 112 または 999 へ。Childline や Women's Aid が専門的な支援を行っています。",whatLawSays:"相談窓口はセーフガーディング方針に基づき秘密厳守の支援や機関紹介を行います。子どもに危険が及ぶ場合は、児童保護当局への連絡が必要になることがあります。",whatYouCanDo:"差し迫った危険がある場合は 112 または 999 へ。Childline は電話やオンラインチャットで利用でき、Women's Aid は24時間対応の無料電話相談を行っています。",sourceName:"Women’s Aid Ireland / Childline",sourceUrl:"https://www.womensaid.ie/are-you-in-immediate-danger/",hotlines:[{label:"緊急通報",number:"112",note:"999でも接続可・差し迫った危険時"},{label:"Childline",number:"1800 66 66 66",note:"子ども・若者向け無料相談",url:"https://www.childline.ie/"},{label:"Women’s Aid",number:"1800 341 900",note:"24時間対応の無料ヘルプライン",url:"https://www.womensaid.ie/"}]}
   ]
  }
 },
 {
  id:"India",
  flag:"🇮🇳",
  en:{
   name:"India",
   note:"Implementation and local contacts can vary by state and union territory.",
   topics:[
    {id:"in-age",category:"Age & Consent",title:"Age of majority & legal basics",summary:"The general age of majority is 18, with separate rules for specific legal issues.",whatLawSays:"The Majority Act 1875 generally sets 18 as the age of majority. Child-protection laws use their own definitions and age thresholds; the Juvenile Justice Act defines a child as a person under 18.",whatYouCanDo:"Check the relevant central law and state-level implementation. For legal aid, contact the National Legal Services Authority or your State Legal Services Authority.",sourceName:"India Code — Majority Act 1875",sourceUrl:"https://www.indiacode.nic.in/"},
    {id:"in-school",category:"School",title:"Education & school protections",summary:"The Right to Education Act guarantees free and compulsory elementary education for children aged 6–14.",whatLawSays:"Article 21A and the Right of Children to Free and Compulsory Education Act provide free and compulsory education for children aged 6–14. The POCSO Act protects children from sexual offences, including in institutional settings.",whatYouCanDo:"Raise concerns with the school’s child-protection or grievance committee and the district education office. For child safety concerns, contact Child Helpline 1098.",sourceName:"Ministry of Education — Right to Education",sourceUrl:"https://dsel.education.gov.in/rte"},
    {id:"in-safety",category:"Safety",title:"Personal safety & online harassment",summary:"Laws address sexual offences against children, stalking, harassment and some forms of cyber abuse.",whatLawSays:"The POCSO Act protects children under 18 from sexual offences. The Bharatiya Nyaya Sanhita and Information Technology Act include offences relevant to stalking, voyeurism, harassment and certain online conduct.",whatYouCanDo:"If in immediate danger call 112. Preserve evidence if safe and report cybercrime through the national portal. A child can contact 1098 for protection and support.",sourceName:"National Cyber Crime Reporting Portal",sourceUrl:"https://cybercrime.gov.in/"},
    {id:"in-health",category:"Health",title:"Health & body autonomy",summary:"Public health services and adolescent-health programmes provide information and referrals; privacy rules can vary.",whatLawSays:"The Adolescent Friendly Health Clinic programme provides counselling and health services. Confidentiality and guardian involvement depend on the service, age and safeguarding obligations; do not assume every service is fully confidential.",whatYouCanDo:"Ask the provider what will remain confidential and what may need to be shared for safety. Use a government health facility or official health portal for local services.",sourceName:"National Health Mission — RKSK",sourceUrl:"https://nhm.gov.in/"},
    {id:"in-work",category:"Work",title:"Work & part-time job rights",summary:"The Child and Adolescent Labour law prohibits employment of children under 14, with limited exceptions, and restricts hazardous work for adolescents.",whatLawSays:"The Child and Adolescent Labour (Prohibition and Regulation) Act prohibits employing children under 14 in occupations and processes, subject to narrow statutory exceptions. Adolescents aged 14–18 are prohibited from hazardous occupations and processes.",whatYouCanDo:"Do not accept hazardous work or work that interferes with schooling. Keep details of the employer and conditions; contact the labour department or Child Helpline if a child is being exploited.",sourceName:"Ministry of Labour & Employment — Child Labour",sourceUrl:"https://labour.gov.in/childlabour"},
    {id:"in-help",category:"Helplines",title:"Verified emergency hotlines & legal support",summary:"India’s national emergency number is 112; 1098 supports children and 181 supports women in participating states/UTs.",whatLawSays:"The 112 Emergency Response Support System is the national emergency number. Child Helpline 1098 is integrated with 112. Women Helpline 181 availability is not uniform in every state/UT; verify local operation.",whatYouCanDo:"Call 112 for immediate police, fire or ambulance help. Call 1098 for a child in distress. Women Helpline 181 provides support in participating states/UTs; confirm availability locally.",sourceName:"India.gov.in / Ministry of Women and Child Development",sourceUrl:"https://www.india.gov.in/directory/helpline",hotlines:[{label:"Emergency services",number:"112",note:"Police, fire and ambulance",url:"https://112.gov.in/"},{label:"Child Helpline",number:"1098",note:"24/7 child protection support",url:"https://www.wcd.gov.in/child/child-helpline"},{label:"Women Helpline",number:"181",note:"Availability varies by state/UT",url:"https://wcd.gov.in/public/women/help"}]}
   ]
  },
  ja:{
   name:"インド",
   note:"制度の実施状況や現地の連絡先は、州や連邦直轄領（UT）によって異なる場合があります。",
   topics:[
    {id:"in-age",category:"Age & Consent",title:"成人年齢と法的な基本ルール",summary:"一般的な成人年齢は18歳ですが、個別の法的問題には別の規定が適用されます。",whatLawSays:"1875年多数決法（Majority Act 1875）は原則として18歳を成人年齢としています。児童保護関連法には独自の定義や年齢基準があり、少年司法法では18歳未満を子どもと定義しています。",whatYouCanDo:"関係する中央法と各州での運用状況を確認してください。法律扶助については、国家法律扶助機構（NALSA）や各州の法律扶助機関に問い合わせることができます。",sourceName:"India Code — Majority Act 1875",sourceUrl:"https://www.indiacode.nic.in/"},
    {id:"in-school",category:"School",title:"教育と学校での保護",summary:"教育権法（Right to Education Act）は6〜14歳の子どもに無償かつ義務的な初等教育を保障しています。",whatLawSays:"憲法第21A条および無償・義務教育権利法は6〜14歳の子どもへの無償・義務教育を定めています。また、POCSO法（性的虐待からの児童保護法）は、施設内を含め18歳未満の子どもを性犯罪から保護しています。",whatYouCanDo:"学校の児童保護委員会や苦情処理委員会、または地区教育事務所に相談してください。子どもの安全に関する相談はチャイルドヘルプライン 1098 に連絡できます。",sourceName:"教育省 — 教育権法（Right to Education）",sourceUrl:"https://dsel.education.gov.in/rte"},
    {id:"in-safety",category:"Safety",title:"身の安全とオンライン上の嫌がらせ",summary:"子どもに対する性犯罪、ストーカー、ハラスメント、一部のサイバー被害は法令で扱われます。",whatLawSays:"POCSO法は18歳未満の子どもを性犯罪から保護しています。バーラティヤ・ニャーヤ・サンヒター（BNS）や情報技術法（IT法）には、ストーカー、のぞき、ハラスメントや一定のオンライン行為に関する規定があります。",whatYouCanDo:"差し迫った危険がある場合は 112 へ。安全が確保できる範囲で証拠を保存し、国家サイバー犯罪通報ポータルから通報してください。子ども本人の保護や相談には 1098 が利用できます。",sourceName:"国家サイバー犯罪通報ポータル",sourceUrl:"https://cybercrime.gov.in/"},
    {id:"in-health",category:"Health",title:"健康と心身の自己決定",summary:"公的医療サービスや思春期保健プログラムで情報や案内を受けられますが、プライバシーの扱いは異なります。",whatLawSays:"思春期向け保健クリニック（Adolescent Friendly Health Clinic）などの枠組みでカウンセリングや医療支援が行われています。秘密保持や保護者の関与はサービス内容、年齢、安全確保の義務によって異なり、常に完全に秘密にされるとは限りません。",whatYouCanDo:"どこまで秘密が守られ、安全のためにどのような情報が共有され得るかを窓口で確認してください。地域の案内には公的医療機関や公式保健ポータルを利用しましょう。",sourceName:"国家保健ミッション（NHM） — RKSK",sourceUrl:"https://nhm.gov.in/"},
    {id:"in-work",category:"Work",title:"仕事・アルバイトの権利",summary:"児童・青少年労働法は限定的な例外を除き14歳未満の就労を禁じ、14〜18歳の危険業務を制限しています。",whatLawSays:"児童・青少年労働（禁止および規制）法は、法令で定められた狭い例外を除き、14歳未満の子どもを職種や作業に就かせることを禁じています。14〜18歳の青少年には危険な職種・作業が禁止されています。",whatYouCanDo:"危険な仕事や就学を妨げる働き方は引き受けないでください。雇用主や労働条件の記録を残し、搾取のおそれがある場合は労働局やチャイルドヘルプラインに相談してください。",sourceName:"労働雇用省 — 児童労働案内",sourceUrl:"https://labour.gov.in/childlabour"},
    {id:"in-help",category:"Helplines",title:"確認済みの緊急通報・相談窓口",summary:"インドの全国共通緊急通報番号は 112 です。1098 は子ども向け、181 は対象州・地域での女性向け相談窓口です。",whatLawSays:"112 緊急対応支援システム（ERSS）が全国共通の緊急番号です。チャイルドヘルプライン 1098 は 112 と連携しています。女性ヘルプライン 181 の運用状況は州・連邦直轄領によって異なるため、現地での稼働を確認してください。",whatYouCanDo:"警察・消防・救急の緊急時は 112 へ。困っている子どもについては 1098 へ連絡してください。女性ヘルプライン 181 は実施中の州・地域で支援を行っており、現地での利用可否を確認しましょう。",sourceName:"India.gov.in / 女性児童開発省",sourceUrl:"https://www.india.gov.in/directory/helpline",hotlines:[{label:"緊急通報",number:"112",note:"警察・消防・救急",url:"https://112.gov.in/"},{label:"チャイルドヘルプライン",number:"1098",note:"24時間対応の子ども保護相談",url:"https://www.wcd.gov.in/child/child-helpline"},{label:"女性ヘルプライン",number:"181",note:"対応状況は州・地域により異なります",url:"https://wcd.gov.in/public/women/help"}]}
   ]
  }
 }
];

const copy = {
 en:{
  eyebrowHero:"A STUDENT-CENTRED RIGHTS LIBRARY",
  eyebrowExplorer:"COUNTRY EXPLORER",
  eyebrowApproach:"OUR APPROACH",
  browse:"Browse Countries",
  how:"How It Works",
  suggest:"Suggest / Flag Update",
  exit:"Quick Exit",
  headline:"Your rights, translated into plain English.",
  sub:"Select a country to see clear, plain-language legal protections, school and workplace rules, and verified emergency helplines—with no tracking and no account required.",
  search:"Type a country name (e.g., Japan, Ireland, United States, United Kingdom, India)...",
  all:"All Topics",
  source:"Sourced from Official Public Portals & Global Rights Databases",
  copy:"Copy Shareable Summary",
  copied:"Copied!",
  copyFallback:"Copy is unavailable in this browser. Select and copy the text instead.",
  read:"Read Action Steps",
  actions:"What you can do",
  law:"What the law says",
  callLinks:"CALL / SUPPORT LINKS",
  official:"Official Source",
  sourcePrefix:"Source",
  notFoundTitle:"We don’t have that country yet.",
  notFoundBody:(q:string)=>`Suggest “${q}” and include an official source if you have one.`,
  suggestCountryBtn:"Suggest This Country",
  explorerDisclaimer:"Information is a starting point, not a legal determination. Laws, eligibility and helpline availability can change; confirm details with the linked official source. This library is not monitored and cannot dispatch help.",
  built:"Built for clarity, transparency, and safety.",
  plain:"Plain-Language Legal Translation",
  plainBody:"Real laws, zero legalese. Dense statutes and government policies are translated into readable cards covering school protections, work, healthcare privacy and online safety—with links to original sources.",
  databases:"Built From Official Databases",
  databasesBody:"Entries link to national government portals, legislation and established public services. Community suggestions help identify gaps, but submissions are not published automatically or treated as verified.",
  stealth:"Built-In Stealth & Privacy",
  stealthBody:"No account, analytics or search-history storage is built into this demo. Quick Exit replaces the current page with a neutral search page. It cannot erase browser history, network logs, downloads or traces on a shared device.",
  footerTagline:"Study & Civic Reference · Educational resource",
  language:"Language",
  disclaimer:"Disclaimer",
  top:"Back to top",
  modalEyebrowSuggest:"COMMUNITY INPUT",
  modalEyebrowDisclaimer:"IMPORTANT INFORMATION",
  modalTitleSuggest:"Suggest / Flag an Update",
  modalTitleDisclaimer:"Educational Disclaimer",
  submittedTitle:"Thank you for the suggestion.",
  submittedBody:"Your entry has been captured in this demo’s local confirmation state. No information was sent to a server, and it has not been published or verified.",
  close:"Close",
  updateTypeLabel:"Type of update",
  updateTypes:["Suggest a country","Flag an outdated number","Suggest a correction","Submit an official source"],
  countryRegionLabel:"Country / region",
  countryRegionPlaceholder:"e.g. Japan",
  reviewLabel:"What should we review?",
  reviewPlaceholder:"Describe the missing country, correction or outdated detail...",
  sourceLinkLabel:"Official source link (optional)",
  demoNote:"Demo form: submissions stay in this page’s temporary state. Do not include names, contact details or sensitive personal stories.",
  submitBtn:"Submit suggestion",
  disclaimerParagraphs:[
   "SheKnows is an educational study and civic-reference project. It provides general information in plain language and links to sources; it is not a lawyer, law firm, government agency or emergency service.",
   "Legal rules can change and may depend on your age, location, circumstances and local procedures. A summary may omit exceptions or recent changes. Always read the linked primary source and seek qualified local advice before making legal decisions.",
   "If you are in immediate danger, contact the emergency service for your location. This website is not monitored and cannot send help. Quick Exit only navigates away from this page; it cannot erase browser history, device records, network logs or monitoring software."
  ],
  understandBtn:"I understand"
 },
 ja:{
  eyebrowHero:"学生・若者のための権利ライブラリ",
  eyebrowExplorer:"国別エクスプローラー",
  eyebrowApproach:"私たちのアプローチ",
  browse:"国を探す",
  how:"仕組みについて",
  suggest:"情報の提案・修正",
  exit:"クイック退出",
  headline:"あなたの権利を、わかりやすい言葉で。",
  sub:"国を選ぶと、法律・学校や職場での保護・確認済みの相談窓口を平易な言葉で確認できます。トラッキングやアカウント登録は不要です。",
  search:"国名を入力（日本、アイルランド、アメリカ、イギリス、インドなど）...",
  all:"すべて",
  source:"公的機関ポータル・国際的な権利データベースを参照",
  copy:"要約をコピー",
  copied:"コピーしました",
  copyFallback:"このブラウザではコピー機能が使えません。テキストを選択してコピーしてください。",
  read:"具体的な行動を見る",
  actions:"できること",
  law:"法律の概要",
  callLinks:"電話・相談リンク",
  official:"公式情報を見る",
  sourcePrefix:"出典",
  notFoundTitle:"その国はまだ掲載されていません。",
  notFoundBody:(q:string)=>`「${q}」の追加を提案できます。公式な情報源があればあわせてお知らせください。`,
  suggestCountryBtn:"この国の追加を提案する",
  explorerDisclaimer:"掲載情報は出発点としての一般的な案内であり、法的な判断や助言ではありません。法律・対象要件・相談窓口の受付状況は変わることがあるため、リンク先の公式情報をご確認ください。本サイトは常時監視されておらず、緊急出動や救助の手配はできません。",
  built:"明確さ・透明性・安全性を大切に。",
  plain:"法律をわかりやすい言葉に",
  plainBody:"難しい法律用語を減らし、学校での保護、仕事、医療プライバシー、オンライン安全などを読みやすいカードにまとめました。元の公的情報へのリンクも掲載しています。",
  databases:"公的データベースを参照",
  databasesBody:"各項目は政府ポータルや法令、公的支援サービスへリンクしています。提案フォームから改善点をお知らせいただけますが、投稿が自動で公開されたり検証済みとして扱われたりすることはありません。",
  stealth:"プライバシーへの配慮",
  stealthBody:"このデモにはアカウント登録やアクセス解析、検索履歴の保存機能はありません。クイック退出を押すと現在のページを別の検索ページへ切り替えますが、閲覧履歴や通信ログ、ダウンロード履歴、共有端末上の痕跡を消去するものではありません。",
  footerTagline:"学習・シビックリファレンス · 教育目的のリソース",
  language:"表示言語",
  disclaimer:"免責事項",
  top:"ページ上部へ",
  modalEyebrowSuggest:"ご意見・情報提供",
  modalEyebrowDisclaimer:"重要なお知らせ",
  modalTitleSuggest:"情報の提案・修正を知らせる",
  modalTitleDisclaimer:"教育目的に関する免責事項",
  submittedTitle:"ご提案ありがとうございます。",
  submittedBody:"入力内容は本デモの一時的な確認状態にのみ記録されました。サーバーへ送信されたり、公開・検証されたりすることはありません。",
  close:"閉じる",
  updateTypeLabel:"提案・報告の種類",
  updateTypes:["国の追加を提案する","古い連絡先・番号を知らせる","内容の修正を提案する","公式情報源を共有する"],
  countryRegionLabel:"国・地域",
  countryRegionPlaceholder:"例：日本",
  reviewLabel:"確認してほしい内容",
  reviewPlaceholder:"追加したい国や、修正・更新が必要な点をご記入ください...",
  sourceLinkLabel:"公式情報源のURL（任意）",
  demoNote:"デモ用フォームです。入力内容はこのページの一時的な状態にのみ残ります。氏名、連絡先、機微な個人情報は入力しないでください。",
  submitBtn:"提案を送信する",
  disclaimerParagraphs:[
   "SheKnows は学習およびシビックリファレンスを目的とした教育プロジェクトです。平易な言葉で一般的な情報をまとめ、関連リンクを提供するものですが、弁護士・法律事務所・政府機関・緊急通報サービスではありません。",
   "法制度は変更されることがあり、年齢や居住地、状況、現地の運用によっても異なります。要約には例外や最新の改正が含まれない場合があります。法的な判断を行う際は、必ずリンク先の一次情報をご確認のうえ、適切な専門機関・専門家にご相談ください。",
   "差し迫った危険がある場合は、お住まいの地域の緊急通報機関へ連絡してください。このウェブサイトは常時監視されておらず、救助や出動を手配できません。クイック退出は現在のページから別ページへ移動するだけであり、閲覧履歴、端末の記録、通信ログ、監視ソフト等の痕跡を消去するものではありません。"
  ],
  understandBtn:"内容を確認しました"
 }
};

export default function Home() {
 const [selectedCountry,setSelectedCountry] = useState<Country["id"]>("Japan");
 const [searchQuery,setSearchQuery] = useState("");
 const [activeCategory,setActiveCategory] = useState<Category>("All Topics");
 const [expandedCardId,setExpandedCardId] = useState<string|null>(null);
 const [activeModal,setActiveModal] = useState<"suggest"|"disclaimer"|null>(null);
 const [language,setLanguage] = useState<"en"|"ja">("en");
 const [suggestCountry,setSuggestCountry] = useState("");
 const [suggestType,setSuggestType] = useState("");
 const [suggestMessage,setSuggestMessage] = useState("");
 const [suggestSource,setSuggestSource] = useState("");
 const [submitted,setSubmitted] = useState(false);
 const [toast,setToast] = useState("");
 const [mobileMenu,setMobileMenu] = useState(false);
 const escapeAt = useRef(0);
 const t = copy[language];

 useEffect(()=>{
  document.documentElement.lang = language;
 },[language]);

 useEffect(()=>{
  setSuggestType(copy[language].updateTypes[0]);
 },[language]);

 const matches = useMemo(()=>{
  const q = searchQuery.trim().toLowerCase();
  if(!q) return COUNTRIES_DATA;
  return COUNTRIES_DATA.filter(c=>
   c.en.name.toLowerCase().includes(q) ||
   c.ja.name.toLowerCase().includes(q) ||
   c.id.toLowerCase().includes(q)
  );
 },[searchQuery]);

 const countryObj = COUNTRIES_DATA.find(c=>c.id===selectedCountry) || COUNTRIES_DATA[0];
 const country = countryObj[language];
 const filteredTopics = country.topics.filter(x=>activeCategory==="All Topics" || x.category===activeCategory);

 useEffect(()=>{
   const handler=(e:KeyboardEvent)=>{
     if(e.key!=="Escape") return;
     const now=Date.now();
     if(now-escapeAt.current<=600){window.location.replace("https://www.google.com");}
     else escapeAt.current=now;
   };
   window.addEventListener("keydown",handler);
   return ()=>window.removeEventListener("keydown",handler);
 },[]);

 const notify=(message:string)=>{setToast(message);window.setTimeout(()=>setToast(""),2200)};
 const chooseCountry=(id:Country["id"])=>{setSelectedCountry(id);setSearchQuery("");setActiveCategory("All Topics");setExpandedCardId(null);document.getElementById("country-explorer")?.scrollIntoView({behavior:"smooth"});};
 const openSuggest=(prefill="")=>{setSuggestCountry(prefill);setSuggestType(t.updateTypes[0]);setSubmitted(false);setActiveModal("suggest");};

 const summaryText=()=>{
  const header = language==="ja"
   ? `${country.name} — SheKnows 権利サマリー`
   : `${country.name} — SheKnows rights summary`;
  const lawLabel = language==="ja" ? "法律の概要" : "What the law says";
  const doLabel = language==="ja" ? "できること" : "What you can do";
  const srcLabel = language==="ja" ? "出典" : "Source";
  const footerNote = language==="ja"
   ? "教育目的の情報です。最新の現地法令および公式情報源をご確認ください。"
   : "Educational information only. Check current local law and official sources.";
  return `${header}\n\n${country.topics.map(x=>`${x.title}\n${x.summary}\n${lawLabel}: ${x.whatLawSays}\n${doLabel}: ${x.whatYouCanDo}\n${srcLabel}: ${x.sourceName} — ${x.sourceUrl}`).join("\n\n")}\n\n${footerNote}`;
 };

 const copySummary=async()=>{try{await navigator.clipboard.writeText(summaryText());notify(t.copied)}catch{notify(t.copyFallback)}};
 const submitSuggestion=(e:React.FormEvent)=>{e.preventDefault();setSubmitted(true)};
 const scrollTo=(id:string)=>{document.getElementById(id)?.scrollIntoView({behavior:"smooth"});setMobileMenu(false)};

 return <main>
  <header className="sticky top-0 z-40 border-b border-[#E5E5E0] bg-[#FAF9F6]/95 backdrop-blur">
   <div className="container flex h-[76px] items-center justify-between gap-5">
    <button className="text-left" onClick={()=>{setSelectedCountry("Japan");setSearchQuery("");setActiveCategory("All Topics");setExpandedCardId(null);window.scrollTo({top:0,behavior:"smooth"})}} aria-label="SheKnows home">
     <span className="block text-[21px] font-semibold tracking-[-.055em]">SheKnows<span className="text-[#78905D]">.</span></span><span className="block text-[9px] uppercase tracking-[.17em] text-stone-500">Study & Civic Reference</span>
    </button>
    <nav className="hidden items-center gap-7 md:flex">
     <button className="text-[13px] text-stone-600 hover:text-stone-950" onClick={()=>scrollTo("country-explorer")}>{t.browse}</button>
     <button className="text-[13px] text-stone-600 hover:text-stone-950" onClick={()=>scrollTo("how-it-works")}>{t.how}</button>
     <button className="btn btn-quiet" onClick={()=>openSuggest()}><Flag size={14}/>{t.suggest}</button>
     <button className="flex items-center gap-2 rounded-full px-3 py-2 text-xs text-stone-500 hover:bg-stone-100" onClick={()=>window.location.replace("https://www.google.com")}><X size={14}/>{t.exit}</button>
    </nav>
    <div className="flex items-center gap-2 md:hidden">
     <button className="rounded-full p-2 hover:bg-stone-100" onClick={()=>setMobileMenu(!mobileMenu)} aria-label="Open navigation">{mobileMenu?<X size={19}/>:<Menu size={19}/>}</button>
     <button className="btn btn-quiet !px-3 !py-2" onClick={()=>window.location.replace("https://www.google.com")} aria-label="Quick exit"><X size={15}/></button>
    </div>
   </div>
   {mobileMenu&&<div className="container flex flex-col gap-3 border-t border-stone-200 py-4 md:hidden">
    <button className="text-left text-sm" onClick={()=>scrollTo("country-explorer")}>{t.browse}</button><button className="text-left text-sm" onClick={()=>scrollTo("how-it-works")}>{t.how}</button><button className="text-left text-sm" onClick={()=>openSuggest()}>{t.suggest}</button>
   </div>}
  </header>

  <section className="container pb-16 pt-16 md:pb-24 md:pt-24">
   <div className="mx-auto max-w-[850px] text-center">
    <div className="eyebrow mb-5">{t.eyebrowHero}</div>
    <h1 className="text-[clamp(38px,6vw,66px)] font-medium leading-[1.04] tracking-[-.06em]">{t.headline}</h1>
    <p className="mx-auto mt-6 max-w-[650px] text-[15px] leading-7 text-stone-600">{t.sub}</p>
    <div className="relative mx-auto mt-9 max-w-[680px] rounded-2xl border border-[#E5E5E0] bg-white p-2 shadow-soft">
     <div className="flex items-center gap-3 px-3"><Search size={19} className="shrink-0 text-stone-400"/><input className="w-full bg-transparent py-3 text-left text-sm outline-none placeholder:text-stone-400" placeholder={t.search} value={searchQuery} onChange={e=>setSearchQuery(e.target.value)} aria-label="Search countries"/>{searchQuery&&<button onClick={()=>setSearchQuery("")} aria-label="Clear search"><X size={16} className="text-stone-400"/></button>}</div>
     {searchQuery.trim()&&matches.length>0&&<div className="absolute left-2 right-2 top-[calc(100%+7px)] z-30 overflow-hidden rounded-xl border border-stone-200 bg-white text-left shadow-xl">{matches.map(c=><button key={c.id} className="flex w-full items-center gap-3 px-4 py-3 text-sm hover:bg-[#F4F6F0]" onClick={()=>chooseCountry(c.id)}>{c.flag}<span>{c[language].name}</span><ArrowUpRight size={13} className="ml-auto text-stone-400"/></button>)}</div>}
    </div>
    <div className="mt-5 flex flex-wrap justify-center gap-2">
     {COUNTRIES_DATA.map(c=><button key={c.id} onClick={()=>chooseCountry(c.id)} className={`pill ${selectedCountry===c.id?"active":""}`}>{c.flag} <span className="ml-1">{c[language].name}</span></button>)}
    </div>
   </div>
  </section>

  <section id="country-explorer" className="scroll-mt-24 border-y border-[#E5E5E0] bg-[#F4F3EE] py-14 md:py-20">
   <div className="container">
    <div className="flex flex-wrap items-end justify-between gap-5">
     <div><div className="eyebrow mb-3">{t.eyebrowExplorer}</div><h2 className="text-3xl font-medium tracking-[-.045em] md:text-[42px]">{countryObj.flag} {country.name}</h2><p className="mt-2 max-w-2xl text-sm leading-6 text-stone-600">{country.note}</p></div>
     <button className="btn btn-primary" onClick={copySummary}><Clipboard size={15}/>{t.copy}</button>
    </div>
    <div className="mt-5 flex items-center gap-2 text-[11px] text-stone-500"><ShieldCheck size={14} className="text-[#607B45]"/>{t.source}</div>
    <div className="mt-8 flex flex-wrap gap-2">
     {CATEGORIES.map(cat=><button key={cat} className={`pill ${activeCategory===cat?"active":""}`} onClick={()=>{setActiveCategory(cat);setExpandedCardId(null)}}>{CATEGORY_LABELS[cat][language]}</button>)}
    </div>
    {matches.length===0&&searchQuery.trim()?<div className="card mt-8 flex flex-col items-start gap-4 p-8 md:p-10"><div className="rounded-full bg-[#ECFDF5] p-3 text-sage"><Search size={20}/></div><div><h3 className="text-xl font-medium">{t.notFoundTitle}</h3><p className="mt-2 text-sm text-stone-600">{t.notFoundBody(searchQuery)}</p></div><button className="btn btn-primary" onClick={()=>openSuggest(searchQuery)}>{t.suggestCountryBtn} <ArrowUpRight size={15}/></button></div>:
    <div className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
     {filteredTopics.map((topic,i)=>{
      const open=expandedCardId===topic.id;
      const Icon=[BookOpen,ShieldCheck,HeartHandshake,HeartHandshake,FileText,PhoneIcon][i]||FileText;
      const catLabel = CATEGORY_LABELS[topic.category as Category]?.[language] || topic.category;
      return <article key={topic.id} className={`card topic-card overflow-hidden ${open?"border-[#B9C8AA]":""}`}>
       <button className="flex w-full items-start justify-between gap-4 p-6 text-left" onClick={()=>setExpandedCardId(open?null:topic.id)} aria-expanded={open}>
        <div><div className="mb-4 flex items-center gap-2"><span className="rounded-full bg-[#ECFDF5] p-2 text-sage"><Icon size={16}/></span><span className="text-[10px] font-bold uppercase tracking-[.13em] text-stone-500">{catLabel}</span></div><h3 className="text-[18px] font-medium leading-snug tracking-[-.025em]">{topic.title}</h3><p className="mt-3 text-[13px] leading-6 text-stone-600">{topic.summary}</p></div>
        <span className="mt-1 shrink-0 rounded-full border border-stone-200 p-2 text-stone-500">{open?<ChevronUp size={15}/>:<ChevronDown size={15}/>}</span>
       </button>
       {open&&<div className="border-t border-stone-100 bg-[#FEFEFC] px-6 pb-6 pt-5">
        <div className="mb-4"><div className="eyebrow mb-2">{t.law}</div><p className="text-[13px] leading-6 text-stone-700">{topic.whatLawSays}</p></div>
        <div className="mb-5"><div className="eyebrow mb-2">{t.actions}</div><p className="text-[13px] leading-6 text-stone-700">{topic.whatYouCanDo}</p></div>
        {topic.hotlines&&<div className="mb-5 space-y-2 rounded-xl bg-[#F4F6F0] p-4">
         <div className="eyebrow mb-3">{t.callLinks}</div>
         {topic.hotlines.map(h=><div key={h.label} className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E1E7DA] pb-2 last:border-0 last:pb-0"><div><div className="text-[13px] font-semibold">{h.label}</div><div className="text-[11px] text-stone-500">{h.note}</div></div><a className="rounded-full bg-white px-3 py-1.5 text-xs font-semibold no-underline" href={`tel:${h.number.replace(/[^0-9+*#]/g,"")}`}>{h.number}</a></div>)}
        </div>}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-stone-100 pt-4"><div className="text-[11px] text-stone-500">{t.sourcePrefix}: {topic.sourceName}</div><a className="inline-flex items-center gap-1 text-xs font-semibold" href={topic.sourceUrl} target="_blank" rel="noopener noreferrer">{t.official}<ExternalLink size={12}/></a></div>
       </div>}
      </article>
     })}
    </div>}
    <p className="mt-6 text-[11px] leading-5 text-stone-500">{t.explorerDisclaimer}</p>
   </div>
  </section>

  <section id="how-it-works" className="container scroll-mt-24 py-16 md:py-24">
   <div className="max-w-[680px]"><div className="eyebrow mb-4">{t.eyebrowApproach}</div><h2 className="text-3xl font-medium tracking-[-.045em] md:text-[42px]">{t.built}</h2></div>
   <div className="mt-9 grid gap-4 md:grid-cols-3">
    {[{n:"01",icon:BookOpen,title:t.plain,body:t.plainBody},{n:"02",icon:ShieldCheck,title:t.databases,body:t.databasesBody},{n:"03",icon:LockKeyhole,title:t.stealth,body:t.stealthBody}].map(x=><div key={x.n} className="card p-7 md:p-8"><div className="flex items-center justify-between"><span className="text-xs font-semibold tracking-[.15em] text-[#71845B]">{x.n}</span><x.icon size={19} className="text-stone-400"/></div><h3 className="mt-9 text-lg font-medium tracking-[-.025em]">{x.title}</h3><p className="mt-3 text-[13px] leading-6 text-stone-600">{x.body}</p></div>)}
   </div>
  </section>

  <footer className="border-t border-[#E5E5E0] bg-white py-8">
   <div className="container flex flex-wrap items-center justify-between gap-5">
    <div><div className="text-lg font-semibold tracking-[-.05em]">SheKnows<span className="text-[#78905D]">.</span></div><div className="mt-1 text-[10px] text-stone-400">{t.footerTagline}</div></div>
    <div className="flex flex-wrap items-center gap-3">
     <button className="btn btn-quiet !py-2" onClick={()=>setLanguage(language==="en"?"ja":"en")}><Languages size={14}/>{t.language}: {language==="en"?"English":"日本語"}</button>
     <button className="btn btn-quiet !py-2" onClick={()=>setActiveModal("disclaimer")}>{t.disclaimer}</button>
     <button className="btn btn-quiet !py-2" onClick={()=>window.scrollTo({top:0,behavior:"smooth"})}><ArrowUp size={14}/>{t.top}</button>
    </div>
   </div>
  </footer>

  {activeModal&&<div className="modal-backdrop" role="presentation" onMouseDown={e=>{if(e.target===e.currentTarget)setActiveModal(null)}}><section className="modal" role="dialog" aria-modal="true" aria-labelledby="modal-title">
   <div className="flex items-start justify-between gap-4"><div><div className="eyebrow mb-2">{activeModal==="suggest"?t.modalEyebrowSuggest:t.modalEyebrowDisclaimer}</div><h2 id="modal-title" className="text-2xl font-medium tracking-[-.04em]">{activeModal==="suggest"?t.modalTitleSuggest:t.modalTitleDisclaimer}</h2></div><button className="rounded-full p-2 hover:bg-stone-100" onClick={()=>setActiveModal(null)} aria-label="Close dialog"><X size={18}/></button></div>
   {activeModal==="suggest"?submitted?<div className="py-9 text-center"><div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#ECFDF5] text-sage"><Check size={22}/></div><h3 className="mt-4 text-xl font-medium">{t.submittedTitle}</h3><p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-stone-600">{t.submittedBody}</p><button className="btn btn-primary mt-6" onClick={()=>setActiveModal(null)}>{t.close}</button></div>:<form className="mt-6 space-y-4" onSubmit={submitSuggestion}>
    <div><label className="mb-2 block text-xs font-semibold text-stone-600">{t.updateTypeLabel}</label><select className="field" value={suggestType} onChange={e=>setSuggestType(e.target.value)}>{t.updateTypes.map(opt=><option key={opt} value={opt}>{opt}</option>)}</select></div>
    <div><label className="mb-2 block text-xs font-semibold text-stone-600">{t.countryRegionLabel}</label><input className="field" value={suggestCountry} onChange={e=>setSuggestCountry(e.target.value)} placeholder={t.countryRegionPlaceholder} required/></div>
    <div><label className="mb-2 block text-xs font-semibold text-stone-600">{t.reviewLabel}</label><textarea className="field min-h-[96px] resize-y" value={suggestMessage} onChange={e=>setSuggestMessage(e.target.value)} placeholder={t.reviewPlaceholder} required/></div>
    <div><label className="mb-2 block text-xs font-semibold text-stone-600">{t.sourceLinkLabel}</label><input className="field" type="url" value={suggestSource} onChange={e=>setSuggestSource(e.target.value)} placeholder="https://..."/></div>
    <p className="text-[11px] leading-5 text-stone-500">{t.demoNote}</p>
    <button className="btn btn-primary w-full" type="submit">{t.submitBtn} <ArrowUpRight size={15}/></button>
   </form>:<div className="mt-5 space-y-4 text-sm leading-7 text-stone-600">{t.disclaimerParagraphs.map((p,idx)=><p key={idx}>{p}</p>)}<button className="btn btn-primary mt-2 w-full" onClick={()=>setActiveModal(null)}>{t.understandBtn}</button></div>}
  </section></div>}
  {toast&&<div className="toast" role="status">{toast}</div>}
 </main>;
}

function PhoneIcon(props:React.ComponentProps<typeof HeartHandshake>){return <HeartHandshake {...props}/>}
