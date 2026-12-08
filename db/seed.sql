-- YojanaSetu seed data: National + UP, Bihar, Maharashtra, Rajasthan, MP.
--
-- Apply after db/schema.sql with:
--   wrangler d1 execute yojana-setu-db --local  --file=db/seed.sql
--   wrangler d1 execute yojana-setu-db --remote --file=db/seed.sql
--
-- Benefit amounts and criteria are indicative summaries for demo
-- purposes — always verify the current details on the official_url
-- before relying on them. `INSERT OR REPLACE` makes re-running this
-- file safe.

-- ---------------------------------------------------------------------
-- National schemes
-- ---------------------------------------------------------------------

INSERT OR REPLACE INTO schemes
  (id, name, description, state_code, target_group, benefit, eligibility,
   documents, how_to_apply, official_url, min_age, max_age,
   max_annual_income_inr, requires_farmer, gender, created_at, updated_at)
VALUES
  ('pm-kisan',
   'PM-KISAN Samman Nidhi',
   'Income support for landholding farmer families, paid directly into bank accounts in three instalments every year.',
   'national', 'farmers', '₹6,000 per year in three instalments of ₹2,000',
   '["Landholding farmer families with cultivable land in their name", "Bank account must be linked with Aadhaar and e-KYC completed"]',
   '["Aadhaar card", "Land records (khata/khasra)", "Bank account passbook"]',
   'Register on the PM-KISAN portal or at a CSC with Aadhaar and land records, then complete e-KYC.',
   'https://pmkisan.gov.in', 18, NULL, NULL, 1, NULL,
   '2026-01-05 09:00:00', '2026-11-02 09:00:00'),

  ('pmay-gramin',
   'PM Awas Yojana – Gramin (PMAY-G)',
   'Assistance to build a pucca house for rural households living in kutcha or dilapidated houses.',
   'national', 'families', 'Up to ₹1.20 lakh assistance for house construction (₹1.30 lakh in hilly states)',
   '["Rural household without a pucca house", "Identified from SECC 2011 deprivation parameters", "No adult member earning above the prescribed limits"]',
   '["Aadhaar card", "MGNREGA job card", "Bank account details", "Affidavit of houselessness"]',
   'Names are auto-selected from the permanent waitlist; beneficiaries receive an SMS and must register on the portal to receive instalments.',
   'https://pmayg.nic.in', NULL, NULL, NULL, 0, NULL,
   '2026-01-05 09:00:00', '2026-10-18 09:00:00'),

  ('pm-jay-ayushman',
   'Ayushman Bharat PM-JAY',
   'Cashless health cover for hospitalisation at empanelled public and private hospitals.',
   'national', 'families', '₹5 lakh health cover per family per year on a family floater basis',
   '["Families identified under SECC 2011 deprivation and occupational criteria", "No cap on family size or age"]',
   '["Aadhaar card", "Ration card or family ID", "Mobile number linked with Aadhaar"]',
   'Check eligibility on the portal, complete Aadhaar-based e-KYC and download the Ayushman card.',
   'https://pmjay.gov.in', NULL, NULL, NULL, 0, NULL,
   '2026-01-05 09:00:00', '2026-11-10 09:00:00'),

  ('central-sector-scholarship',
   'Central Sector Scholarship for College and University Students',
   'Scholarship for meritorious students from lower-income families pursuing regular college or university education.',
   'national', 'students', '₹12,000 per year for graduate studies; higher amounts for postgraduate and professional courses',
   '["Passed Class 12 with 80th percentile or above", "Annual family income up to ₹4.5 lakh", "Regular full-time degree course"]',
   '["Class 12 marksheet", "Income certificate", "Aadhaar card", "Bank account details"]',
   'Apply online on the National Scholarship Portal during the application window.',
   'https://scholarships.gov.in', 18, 25, 450000, 0, NULL,
   '2026-01-06 09:00:00', '2026-10-25 09:00:00'),

  ('sukanya-samriddhi-yojana',
   'Sukanya Samriddhi Yojana',
   'Small-deposit savings scheme for the girl child, with attractive interest and tax benefits.',
   'national', 'women', 'Deposits up to ₹1.5 lakh per year earn a high notified interest rate (currently 8.2% p.a.) until maturity',
   '["Girl child below 10 years of age at account opening", "Only one account per girl child; maximum two accounts per family"]',
   '["Birth certificate of the girl child", "Aadhaar and PAN of the parent or guardian", "Address proof"]',
   'Open the account at a post office or authorised bank branch with the birth certificate and parent KYC.',
   'https://www.indiapost.gov.in', NULL, 10, NULL, 0, 'female',
   '2026-01-06 09:00:00', '2026-09-30 09:00:00'),

  ('rashtriya-vayoshri-yojana',
   'Rashtriya Vayoshri Yojana',
   'Free assistive living devices for senior citizens from BPL families who have age-related disabilities.',
   'national', 'seniors', 'Free assistive devices such as walking sticks, hearing aids and spectacles based on assessed need',
   '["Age 60 years or above", "Belongs to a BPL family", "Age-related physical disability or weakness"]',
   '["Aadhaar card", "BPL or income certificate", "Disability assessment certificate"]',
   'Apply through the implementing agency camps or the district social welfare office with the required certificates.',
   'https://socialjustice.gov.in', 60, NULL, NULL, 0, NULL,
   '2026-01-06 09:00:00', '2026-09-15 09:00:00');

-- ---------------------------------------------------------------------
-- Uttar Pradesh schemes
-- ---------------------------------------------------------------------

INSERT OR REPLACE INTO schemes
  (id, name, description, state_code, target_group, benefit, eligibility,
   documents, how_to_apply, official_url, min_age, max_age,
   max_annual_income_inr, requires_farmer, gender, created_at, updated_at)
VALUES
  ('up-kanya-sumangala',
   'Mukhyamantri Kanya Sumangala Yojana (UP)',
   'Financial assistance for the girl child from birth through higher education, paid in instalments at key life stages.',
   'up', 'women', '₹15,000 total assistance in instalments from birth to graduation',
   '["Girl child born in Uttar Pradesh", "Family annual income up to ₹3 lakh", "Maximum two girl children per family"]',
   '["Birth certificate", "Aadhaar card of the girl child and parents", "Income certificate", "Bank account details"]',
   'Apply online on the Kanya Sumangala portal or through the block development office.',
   'https://mksy.up.gov.in', NULL, 18, 300000, 0, 'female',
   '2026-02-01 09:00:00', '2026-10-12 09:00:00'),

  ('up-kisan-durghatna',
   'Mukhyamantri Krishak Durghatna Kalyan Yojana (UP)',
   'Financial assistance to farmer families in case of death or disability caused by an accident during farming and related work.',
   'up', 'farmers', '₹5 lakh on accidental death; graded assistance for disability',
   '["Farmer family of Uttar Pradesh", "Death or disability due to an accident during agricultural work"]',
   '["Aadhaar card", "Land records", "Post-mortem or disability certificate", "FIR or accident report"]',
   'File the claim with the district agriculture office within the prescribed time limit.',
   'https://up.gov.in', 18, NULL, NULL, 1, NULL,
   '2026-02-01 09:00:00', '2026-10-20 09:00:00'),

  ('up-post-matric-scholarship',
   'UP Post-Matric Scholarship',
   'Scholarship and fee reimbursement for students studying after Class 10 in recognised institutions in Uttar Pradesh.',
   'up', 'students', 'Tuition fee reimbursement plus maintenance allowance based on course and category',
   '["Domicile of Uttar Pradesh", "Enrolled in a recognised post-matric course", "Annual family income within the category-wise limit (up to ₹2 lakh for general category)"]',
   '["Aadhaar card", "Income and caste certificate", "Previous year marksheet", "Fee receipt and bank details"]',
   'Fill the online form on the UP Scholarship portal, submit the hard copy to the institution and keep the printout.',
   'https://scholarship.up.gov.in', 15, 30, 200000, 0, NULL,
   '2026-02-02 09:00:00', '2026-11-08 09:00:00'),

  ('up-vidhwa-pension',
   'Destitute Widow Pension Yojana (UP)',
   'Monthly pension for destitute widows with no regular means of support.',
   'up', 'women', '₹1,000 per month pension paid quarterly through bank or post office',
   '["Widow aged 18 years or above", "Resident of Uttar Pradesh", "Not receiving another government pension"]',
   '["Aadhaar card", "Death certificate of spouse", "Income certificate", "Bank account details"]',
   'Apply online through the social welfare department portal or at the block office.',
   'https://up.gov.in', 18, NULL, NULL, 0, 'female',
   '2026-02-02 09:00:00', '2026-09-28 09:00:00');

-- ---------------------------------------------------------------------
-- Bihar schemes
-- ---------------------------------------------------------------------

INSERT OR REPLACE INTO schemes
  (id, name, description, state_code, target_group, benefit, eligibility,
   documents, how_to_apply, official_url, min_age, max_age,
   max_annual_income_inr, requires_farmer, gender, created_at, updated_at)
VALUES
  ('bihar-kanya-utthan',
   'Mukhyamantri Kanya Utthan Yojana (Bihar)',
   'Incentive for unmarried girls on passing graduation, to encourage higher education and delay marriage.',
   'bihar', 'women', '₹50,000 on graduation (paid in two instalments of ₹25,000)',
   '["Girl student passed graduation from a recognised university in Bihar", "Unmarried at the time of application"]',
   '["Graduation certificate and marksheet", "Aadhaar card", "Bank account details"]',
   'Apply on the education department portal after the graduation result is declared.',
   'https://state.bihar.gov.in', 18, 25, NULL, 0, 'female',
   '2026-03-01 09:00:00', '2026-10-15 09:00:00'),

  ('bihar-student-credit-card',
   'Bihar Student Credit Card Yojana',
   'Education loan for students who have passed Class 12 to pursue higher or technical education.',
   'bihar', 'students', 'Education loan up to ₹4 lakh at 1% simple interest',
   '["Resident of Bihar who has passed Class 10+2", "Admitted to a recognised higher or technical course"]',
   '["Aadhaar card", "Class 12 marksheet", "Admission letter", "Income certificate"]',
   'Apply online, then visit the designated bank branch or DRCC with documents for loan sanction.',
   'https://state.bihar.gov.in', 18, 30, NULL, 0, NULL,
   '2026-03-01 09:00:00', '2026-11-05 09:00:00'),

  ('bihar-vridhjan-pension',
   'Mukhyamantri Vridhjan Pension Yojana (Bihar)',
   'Monthly old-age pension for senior citizens of Bihar.',
   'bihar', 'seniors', '₹400 per month for ages 60–79 and ₹500 per month for ages 80 and above',
   '["Age 60 years or above", "Resident of Bihar", "Not receiving any other government pension"]',
   '["Aadhaar card", "Age proof", "Bank account details"]',
   'Apply online on the social security pension portal or at the panchayat/block office.',
   'https://www.sspmis.bihar.gov.in', 60, NULL, NULL, 0, NULL,
   '2026-03-02 09:00:00', '2026-10-08 09:00:00'),

  ('bihar-fasal-sahayata',
   'Bihar Rajya Fasal Sahayata Yojana',
   'Assistance to farmers for crop loss due to drought, flood and other natural calamities, without premium payment.',
   'bihar', 'farmers', 'Up to ₹7,500 per hectare for crop loss, subject to the notified ceiling per farmer',
   '["Farmer with crop loss due to a notified natural calamity", "Crop and land details recorded for the season"]',
   '["Aadhaar card", "Land records", "Bank account details"]',
   'Register crop details on the agriculture portal before sowing and report damage after the calamity.',
   'https://agriculture.bihar.gov.in', 18, NULL, NULL, 1, NULL,
   '2026-03-02 09:00:00', '2026-09-22 09:00:00');

-- ---------------------------------------------------------------------
-- Maharashtra schemes
-- ---------------------------------------------------------------------

INSERT OR REPLACE INTO schemes
  (id, name, description, state_code, target_group, benefit, eligibility,
   documents, how_to_apply, official_url, min_age, max_age,
   max_annual_income_inr, requires_farmer, gender, created_at, updated_at)
VALUES
  ('maharashtra-ladki-bahin',
   'Mukhyamantri Ladki Bahin Yojana (Maharashtra)',
   'Monthly financial assistance to eligible women for their nutritional and health needs and household expenses.',
   'maharashtra', 'women', '₹1,500 per month',
   '["Woman aged 21 to 65 years", "Resident of Maharashtra", "Annual family income up to ₹2.5 lakh", "Not a taxpayer and not receiving a comparable government benefit"]',
   '["Aadhaar card", "Income certificate or yellow ration card", "Bank account linked with Aadhaar", "Domicile proof"]',
   'Apply on the Ladki Bahin portal or through the Anganwadi centre / setu office.',
   'https://ladkibahin.maharashtra.gov.in', 21, 65, 250000, 0, 'female',
   '2026-04-01 09:00:00', '2026-11-12 09:00:00'),

  ('maharashtra-baliraja-vij',
   'Mukhyamantri Baliraja Mofat Veej Yojana (Maharashtra)',
   'Free electricity for agricultural pump connections, reducing the cost of irrigation for farmers.',
   'maharashtra', 'farmers', 'Free electricity for agricultural pumps up to 7.5 HP',
   '["Farmer with an agricultural electricity connection in Maharashtra", "Pump capacity up to 7.5 HP"]',
   '["Aadhaar card", "Electricity bill or consumer number", "Land records"]',
   'No separate application is needed for most consumers; benefits are applied to the bill by the distribution company.',
   'https://www.mahadiscom.in', 18, NULL, NULL, 1, NULL,
   '2026-04-01 09:00:00', '2026-10-28 09:00:00'),

  ('maharashtra-vayoshri',
   'Mukhyamantri Vayoshri Yojana (Maharashtra)',
   'Annual financial assistance to senior citizens for health and daily needs.',
   'maharashtra', 'seniors', '₹3,000 per year assistance',
   '["Age 65 years or above", "Resident of Maharashtra", "Beneficiary of the national food security or identified as eligible"]',
   '["Aadhaar card", "Age proof", "Ration card", "Bank account details"]',
   'Apply through the social welfare office or the designated camps in your district.',
   'https://maharashtra.gov.in', 65, NULL, NULL, 0, NULL,
   '2026-04-02 09:00:00', '2026-09-18 09:00:00'),

  ('maharashtra-post-matric-scholarship',
   'Post-Matric Scholarship (Maharashtra)',
   'Scholarship and fee support for students from eligible categories studying after Class 12 through MahaDBT.',
   'maharashtra', 'students', 'Full tuition fee reimbursement plus maintenance allowance as per category norms',
   '["Domicile of Maharashtra", "Enrolled in a recognised post-matric course", "Annual family income up to ₹2.5 lakh"]',
   '["Aadhaar card", "Caste and income certificates", "Previous year marksheet", "Fee receipt"]',
   'Apply online on the MahaDBT portal and submit documents to the institution.',
   'https://mahadbt.maharashtra.gov.in', 17, 30, 250000, 0, NULL,
   '2026-04-02 09:00:00', '2026-11-01 09:00:00');

-- ---------------------------------------------------------------------
-- Rajasthan schemes
-- ---------------------------------------------------------------------

INSERT OR REPLACE INTO schemes
  (id, name, description, state_code, target_group, benefit, eligibility,
   documents, how_to_apply, official_url, min_age, max_age,
   max_annual_income_inr, requires_farmer, gender, created_at, updated_at)
VALUES
  ('rajasthan-chiranjeevi-bima',
   'Mukhyamantri Chiranjeevi Swasthya Bima Yojana (Rajasthan)',
   'Cashless health insurance for families of Rajasthan at empanelled hospitals.',
   'rajasthan', 'families', '₹25 lakh cashless health cover per family per year',
   '["All families of Rajasthan can enrol on payment of the prescribed premium", "NFSA and SECC families are covered without premium"]',
   '["Aadhaar card", "Ration card or Jan Aadhaar", "Family details"]',
   'Enrol on the Chiranjeevi portal or at an e-Mitra kiosk and receive the health card.',
   'https://chiranjeevi.rajasthan.gov.in', NULL, NULL, NULL, 0, NULL,
   '2026-05-01 09:00:00', '2026-11-06 09:00:00'),

  ('rajasthan-kisan-samman',
   'Mukhyamantri Kisan Samman Nidhi (Rajasthan)',
   'State income support for farmer families, paid in addition to PM-KISAN.',
   'rajasthan', 'farmers', '₹6,000 per year from the state, in addition to PM-KISAN assistance',
   '["Farmer family of Rajasthan", "Registered under PM-KISAN with completed e-KYC"]',
   '["Aadhaar card", "PM-KISAN registration number", "Land records", "Bank account details"]',
   'State assistance is credited to eligible PM-KISAN beneficiaries; keep PM-KISAN e-KYC and land seeding updated.',
   'https://rajasthan.gov.in', 18, NULL, NULL, 1, NULL,
   '2026-05-01 09:00:00', '2026-10-30 09:00:00'),

  ('rajasthan-anuprati-coaching',
   'Mukhyamantri Anuprati Coaching Yojana (Rajasthan)',
   'Free coaching for competitive examinations for meritorious students from weaker sections.',
   'rajasthan', 'students', 'Free coaching for civil services, engineering, medical and other entrance examinations',
   '["Domicile of Rajasthan", "Annual family income up to ₹8 lakh", "Meets the merit criteria of the target examination"]',
   '["Aadhaar card", "Income and caste certificates", "Previous examination marksheet"]',
   'Apply online on the social justice department portal when applications open.',
   'https://sje.rajasthan.gov.in', 18, 35, 800000, 0, NULL,
   '2026-05-02 09:00:00', '2026-10-14 09:00:00'),

  ('rajasthan-vridhjan-pension',
   'Mukhyamantri Vridhjan Samman Pension Yojana (Rajasthan)',
   'Monthly social security pension for elderly citizens of Rajasthan.',
   'rajasthan', 'seniors', 'Monthly pension of ₹750–₹1,000 depending on age, paid quarterly',
   '["Age 60 years or above", "Resident of Rajasthan", "Income within the limits prescribed by the state"]',
   '["Aadhaar card", "Age proof", "Income certificate", "Bank account details"]',
   'Apply on the state pension portal or through the nearest e-Mitra kiosk.',
   'https://sje.rajasthan.gov.in', 60, NULL, NULL, 0, NULL,
   '2026-05-02 09:00:00', '2026-09-25 09:00:00');

-- ---------------------------------------------------------------------
-- Madhya Pradesh schemes
-- ---------------------------------------------------------------------

INSERT OR REPLACE INTO schemes
  (id, name, description, state_code, target_group, benefit, eligibility,
   documents, how_to_apply, official_url, min_age, max_age,
   max_annual_income_inr, requires_farmer, gender, created_at, updated_at)
VALUES
  ('mp-ladli-behna',
   'Mukhyamantri Ladli Behna Yojana (MP)',
   'Monthly assistance to married women for nutrition, health and financial independence.',
   'mp', 'women', '₹1,250 per month',
   '["Married woman aged 23 to 60 years", "Resident of Madhya Pradesh", "Annual family income up to ₹2.5 lakh", "Not an income-tax payer"]',
   '["Aadhaar card linked with Samagra ID", "Samagra ID", "Bank account linked with Aadhaar", "Income certificate"]',
   'Apply on the Ladli Behna portal or at the nearest camp / panchayat office.',
   'https://cmladlibehna.mp.gov.in', 23, 60, 250000, 0, 'female',
   '2026-06-01 09:00:00', '2026-11-14 09:00:00'),

  ('mp-ladli-laxmi',
   'Ladli Laxmi Yojana (MP)',
   'Assistance for the girl child from birth to higher education, to improve enrolment and delay early marriage.',
   'mp', 'women', 'Total assistance of about ₹1.43 lakh in stage-wise instalments up to graduation',
   '["Girl child born in Madhya Pradesh", "Family income within the prescribed limit", "Girl must remain unmarried until 18 years for the final instalments"]',
   '["Birth certificate", "Samagra ID of the girl child and parents", "Aadhaar card", "Bank account details"]',
   'Register at the Anganwadi centre or women and child development office after the birth of the girl child.',
   'https://wcd.mp.gov.in', NULL, NULL, NULL, 0, 'female',
   '2026-06-01 09:00:00', '2026-10-22 09:00:00'),

  ('mp-kisan-kalyan',
   'Mukhyamantri Kisan Kalyan Yojana (MP)',
   'State income support for farmers, paid in addition to PM-KISAN.',
   'mp', 'farmers', '₹2,000 per year from the state, in addition to PM-KISAN assistance',
   '["Farmer of Madhya Pradesh", "Registered under PM-KISAN with completed e-KYC and Samagra seeding"]',
   '["Aadhaar card", "Samagra ID", "PM-KISAN registration number", "Bank account details"]',
   'State assistance is credited automatically to eligible PM-KISAN beneficiaries; keep Samagra e-KYC updated.',
   'https://mp.gov.in', 18, NULL, NULL, 1, NULL,
   '2026-06-02 09:00:00', '2026-10-26 09:00:00'),

  ('mp-medhavi-vidyarthi',
   'Mukhyamantri Medhavi Vidyarthi Yojana (MP)',
   'Free higher and professional education for meritorious students of Madhya Pradesh.',
   'mp', 'students', 'Full tuition fee paid by the state for eligible courses in government and private institutions',
   '["Domicile of Madhya Pradesh", "Secured the prescribed marks in Class 12 board examination", "Family income within the prescribed limit"]',
   '["Class 12 marksheet", "Income and domicile certificates", "Admission letter", "Aadhaar card"]',
   'Apply on the state scholarship portal after Class 12 results and admission.',
   'https://mp.gov.in', 17, 25, NULL, 0, NULL,
   '2026-06-02 09:00:00', '2026-09-29 09:00:00');

-- ---------------------------------------------------------------------
-- Govt rules
-- ---------------------------------------------------------------------

INSERT OR REPLACE INTO govt_rules
  (id, title, summary, details, state_code, category, effective_date,
   source_url, created_at, updated_at)
VALUES
  ('pm-kisan-ekyc-mandatory',
   'PM-KISAN e-KYC is mandatory for every instalment',
   'Farmers must complete Aadhaar-based e-KYC to keep receiving PM-KISAN instalments.',
   'The Centre has made Aadhaar e-KYC compulsory for all registered PM-KISAN beneficiaries. Farmers who do not complete e-KYC — through the PM-KISAN portal, the mobile app with face authentication, or a CSC — may not receive the next instalment until compliance.',
   'national', 'agriculture', '2023-07-01',
   'https://pmkisan.gov.in', '2026-07-01 09:00:00', '2026-11-02 09:00:00'),

  ('income-tax-rebate-12-lakh',
   'Income-tax rebate raised for income up to ₹12 lakh',
   'From FY 2025-26, resident individuals get a full rebate on tax for taxable income up to ₹12 lakh.',
   'Budget 2025 raised the rebate under section 87A so that resident taxpayers with total income up to ₹12 lakh pay no income tax, apart from special-rate income such as capital gains. The benefit applies from 1 April 2025. The new regime slabs were also revised.',
   'national', 'tax', '2025-04-01',
   'https://www.incometax.gov.in', '2026-07-02 09:00:00', '2026-10-18 09:00:00'),

  ('ayushman-coverage-seniors-70',
   'Ayushman health cover extended to all seniors aged 70 and above',
   'Every senior citizen aged 70 or more is now eligible for PM-JAY regardless of income.',
   'The Union Cabinet approved health coverage under Ayushman Bharat PM-JAY for all senior citizens aged 70 years and above, irrespective of income criteria. Eligible seniors can enrol with Aadhaar-based e-KYC and receive the Ayushman Vaya Vandana card for cashless treatment up to ₹5 lakh per year.',
   'national', 'health', '2024-11-01',
   'https://pmjay.gov.in', '2026-07-03 09:00:00', '2026-11-10 09:00:00'),

  ('dpdp-draft-rules-2025',
   'Draft DPDP Rules released for public consultation',
   'The government released draft rules under the Digital Personal Data Protection Act, 2023 for feedback.',
   'Draft Digital Personal Data Protection Rules propose obligations for data fiduciaries on consent notices, breach intimation to the Data Protection Board and affected users, and safeguards for children data. Citizens and organisations were invited to submit comments during the consultation window.',
   'national', 'technology', NULL,
   'https://www.meity.gov.in', '2026-07-04 09:00:00', '2026-09-30 09:00:00'),

  ('up-msp-wheat-procurement',
   'UP wheat procurement at MSP ₹2,425 per quintal',
   'Uttar Pradesh will procure wheat at the Minimum Support Price through its purchase centres.',
   'For the 2025-26 marketing season the MSP for wheat is ₹2,425 per quintal. Farmers in Uttar Pradesh can sell their produce at government purchase centres run by the state food and civil supplies department, subject to moisture and quality norms.',
   'up', 'agriculture', '2025-04-01',
   'https://up.gov.in', '2026-07-05 09:00:00', '2026-10-20 09:00:00'),

  ('up-scholarship-online-only',
   'UP Scholarship applications only through the online portal',
   'Students must file UP Scholarship forms online and submit the printout to their institution.',
   'The Uttar Pradesh social welfare department accepts scholarship applications only through scholarship.up.gov.in. Students must complete the online form, lock it, and submit the signed printout with documents to their school or college within the notified window, failing which the form is treated as incomplete.',
   'up', 'education', NULL,
   'https://scholarship.up.gov.in', '2026-07-06 09:00:00', '2026-11-08 09:00:00'),

  ('bihar-prohibition-in-force',
   'Complete prohibition on alcohol in force in Bihar',
   'Manufacture, sale and consumption of liquor remain banned across Bihar under the state prohibition law.',
   'Bihar enforced a complete ban on alcohol in April 2016 under the Bihar Prohibition and Excise Act. Manufacture, transport, sale and consumption of liquor are offences in the state, with penalties as prescribed under the Act as amended from time to time.',
   'bihar', 'law', '2016-04-05',
   'https://state.bihar.gov.in', '2026-07-07 09:00:00', '2026-09-22 09:00:00'),

  ('bihar-student-loan-interest',
   'Bihar Student Credit Card loans at 1% interest for all',
   'Education loans under the Bihar Student Credit Card scheme carry a uniform 1% simple interest.',
   'Under the Saat Nishchay programme, students of Bihar who pass Class 12 can get an education loan up to ₹4 lakh through the Student Credit Card. The interest rate has been kept at 1% simple interest for all students, repayable after completion of the course and employment.',
   'bihar', 'education', '2024-06-01',
   'https://state.bihar.gov.in', '2026-07-08 09:00:00', '2026-11-05 09:00:00'),

  ('ladki-bahin-income-proof',
   'Ladki Bahin applicants must furnish income proof',
   'Maharashtra requires income proof showing family income up to ₹2.5 lakh for Ladki Bahin benefits.',
   'Women applying for the Mukhyamantri Ladki Bahin Yojana must submit proof that annual family income does not exceed ₹2.5 lakh, such as an income certificate or a yellow ration card. Beneficiaries are required to intimate the department if their income or eligibility status changes.',
   'maharashtra', 'welfare', '2024-07-01',
   'https://ladkibahin.maharashtra.gov.in', '2026-07-09 09:00:00', '2026-11-12 09:00:00'),

  ('maharashtra-free-power-agri-pumps',
   'Free electricity for farm pumps up to 7.5 HP in Maharashtra',
   'Maharashtra supplies free power to eligible agricultural pump connections up to 7.5 HP.',
   'Under the Baliraja free electricity scheme, farmers in Maharashtra with agricultural connections of up to 7.5 HP are not charged for electricity used for irrigation pumps. Consumers are advised to keep their connection and land details updated with the distribution company.',
   'maharashtra', 'agriculture', '2024-10-01',
   'https://www.mahadiscom.in', '2026-07-10 09:00:00', '2026-10-28 09:00:00'),

  ('rajasthan-gig-workers-board',
   'Rajasthan registers gig and platform workers for welfare',
   'Platform-based gig workers in Rajasthan can register with the state welfare board.',
   'Rajasthan enacted the Platform Based Gig Workers (Registration and Welfare) Act, 2023 and constituted a welfare board. Gig and platform workers aged 16 and above who work through apps or aggregators in the state can register to become eligible for welfare measures funded by a welfare fee on aggregators.',
   'rajasthan', 'employment', '2024-01-01',
   'https://rajasthan.gov.in', '2026-07-11 09:00:00', '2026-10-14 09:00:00'),

  ('rajasthan-old-pension-scheme',
   'Rajasthan restores Old Pension Scheme for government staff',
   'State government employees in Rajasthan are covered again under the Old Pension Scheme.',
   'Rajasthan restored the Old Pension Scheme for state government employees appointed on or after 1 January 2004, replacing the National Pension System for new appointees. Pension benefits on retirement are now governed by the state pension rules applicable to the old scheme.',
   'rajasthan', 'employment', '2022-04-01',
   'https://rajasthan.gov.in', '2026-07-12 09:00:00', '2026-09-25 09:00:00'),

  ('mp-ladli-behna-ekyc',
   'Annual e-KYC mandatory for Ladli Behna beneficiaries',
   'Ladli Behna beneficiaries in Madhya Pradesh must complete e-KYC every year to continue monthly assistance.',
   'The Madhya Pradesh government requires Ladli Behna beneficiaries to complete Aadhaar-based e-KYC periodically so that assistance continues without interruption. Beneficiaries whose Samagra and bank details are not seeded may face a temporary stop in payment until the update is completed.',
   'mp', 'welfare', '2025-04-01',
   'https://cmladlibehna.mp.gov.in', '2026-07-13 09:00:00', '2026-11-14 09:00:00'),

  ('mp-samagra-seeding-pmkisan',
   'MP links PM-KISAN benefits with Samagra e-KYC',
   'Farmers in Madhya Pradesh must complete Samagra ID e-KYC to receive PM-KISAN and state instalments smoothly.',
   'Madhya Pradesh has linked farmer benefits with Samagra ID seeding and e-KYC. Farmers are advised to ensure their PM-KISAN registration is seeded with their Samagra ID and Aadhaar, and to complete e-KYC at a CSC or through the mobile app to avoid delays in central and state instalments.',
   'mp', 'agriculture', '2025-01-01',
   'https://mp.gov.in', '2026-07-14 09:00:00', '2026-10-26 09:00:00');

-- ---------------------------------------------------------------------
-- Deep links (migration 0002): backfill scheme_url from official_url,
-- then give the state flagships (and PM-KISAN) a real deep apply URL
-- so the client can be built and demoed before the live scrape lands.
-- link_checked_at is the date these links were last verified.
-- ---------------------------------------------------------------------

UPDATE schemes SET scheme_url = official_url WHERE scheme_url IS NULL;

UPDATE schemes
SET apply_url = 'https://pmkisan.gov.in/registrationformnew.aspx',
    apply_mode = 'online',
    apply_steps = '["Open the PM-KISAN new farmer registration page", "Enter Aadhaar number and land details", "Submit the form and complete e-KYC"]',
    helpline = '155261',
    link_checked_at = '2026-12-01',
    link_status = 'ok'
WHERE id = 'pm-kisan';

UPDATE schemes
SET apply_url = 'https://medhasoft.bih.nic.in/',
    apply_mode = 'online',
    apply_steps = '["Open the MedhaSoft student portal", "Register and fill the Student Credit Card form", "Submit documents at the DRCC or bank branch"]',
    link_checked_at = '2026-12-01',
    link_status = 'ok'
WHERE id = 'bihar-student-credit-card';

UPDATE schemes
SET apply_url = 'https://ladkibahin.maharashtra.gov.in/',
    apply_mode = 'online',
    apply_steps = '["Open the Ladki Bahin portal", "Fill the application with Aadhaar-linked bank details", "Submit income proof with the form"]',
    link_checked_at = '2026-12-01',
    link_status = 'ok'
WHERE id = 'maharashtra-ladki-bahin';

UPDATE schemes
SET apply_url = 'https://cmladlibehna.mp.gov.in/',
    apply_mode = 'online',
    apply_steps = '["Open the Ladli Behna portal", "Fill the form with Samagra ID and bank details", "Complete Aadhaar e-KYC to finish"]',
    link_checked_at = '2026-12-01',
    link_status = 'ok'
WHERE id = 'mp-ladli-behna';

UPDATE schemes
SET apply_url = 'https://scholarship.up.gov.in/',
    apply_mode = 'online',
    apply_steps = '["Open the UP Scholarship portal and fill the online form", "Lock the form and take a printout", "Submit the printout with documents to your institution"]',
    link_checked_at = '2026-12-01',
    link_status = 'ok'
WHERE id = 'up-post-matric-scholarship';

UPDATE schemes
SET apply_url = 'https://sje.rajasthan.gov.in/',
    apply_mode = 'online',
    apply_steps = '["Open the Social Justice department portal", "Apply for the Anuprati Coaching Yojana when applications open", "Upload income and marksheet documents"]',
    link_checked_at = '2026-12-01',
    link_status = 'ok'
WHERE id = 'rajasthan-anuprati-coaching';
