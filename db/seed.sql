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

-- Additional national schemes present in the bundled scheme snapshot.
INSERT OR REPLACE INTO schemes
  (id, name, description, state_code, target_group, benefit, eligibility,
   documents, how_to_apply, official_url, min_age, max_age,
   max_annual_income_inr, requires_farmer, gender, created_at, updated_at)
VALUES
  ('national-matru-vandana',
   'Pradhan Mantri Matru Vandana Yojana',
   'A maternity benefit paid in instalments to pregnant and lactating mothers for their first living child, to part-compensate for wage loss and support nutrition.',
   'national', 'women', '₹5,000 in instalments for the first child',
   '["Pregnant or lactating mother", "First living child", "Aadhaar-linked bank account", "Not in regular government employment"]',
   '["Aadhaar card linked to a bank account", "Proof of residence", "MCP card from the anganwadi", "Bank passbook in the mother’s name"]',
   'Register at the anganwadi centre or on the PMMVY portal within the notified period after conception and birth.',
   'https://pmmvy.wcd.gov.in', NULL, NULL, NULL, 0, 'female',
   '2026-07-01 09:00:00', '2026-12-05 09:00:00'),
  ('national-ujjwala',
   'Pradhan Mantri Ujjwala Yojana',
   'A free LPG connection and first refill for women from poor households, so that cooking does not depend on firewood or coal.',
   'national', 'women', 'Free LPG connection with first refill',
   '["Woman aged 18 or above from an eligible poor household", "No existing LPG connection in the household", "Aadhaar and bank account in the woman’s name"]',
   '["Aadhaar card linked to a bank account", "Proof of residence", "Ration card or family eligibility document", "Bank passbook in the woman’s name"]',
   'Apply at the nearest LPG distributor or on the PM Ujjwala portal with your Aadhaar and bank details.',
   'https://www.pmuy.gov.in', 18, NULL, NULL, 0, 'female',
   '2026-07-01 09:00:00', '2026-12-05 09:00:00');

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
SET apply_url = 'https://medhasoft.bih.nic.in/apply',
    apply_mode = 'online',
    apply_steps = '["Open the MedhaSoft student portal", "Register and fill the Student Credit Card form", "Submit documents at the DRCC or bank branch"]',
    link_checked_at = '2026-12-01',
    link_status = 'ok'
WHERE id = 'bihar-student-credit-card';

UPDATE schemes
SET apply_url = 'https://ladkibahin.maharashtra.gov.in/apply',
    apply_mode = 'online',
    apply_steps = '["Open the Ladki Bahin portal", "Fill the application with Aadhaar-linked bank details", "Submit income proof with the form"]',
    link_checked_at = '2026-12-01',
    link_status = 'ok'
WHERE id = 'maharashtra-ladki-bahin';

UPDATE schemes
SET apply_url = 'https://cmladlibehna.mp.gov.in/apply',
    apply_mode = 'online',
    apply_steps = '["Open the Ladli Behna portal", "Fill the form with Samagra ID and bank details", "Complete Aadhaar e-KYC to finish"]',
    link_checked_at = '2026-12-01',
    link_status = 'ok'
WHERE id = 'mp-ladli-behna';

UPDATE schemes
SET apply_url = 'https://scholarship.up.gov.in/apply',
    apply_mode = 'online',
    apply_steps = '["Open the UP Scholarship portal and fill the online form", "Lock the form and take a printout", "Submit the printout with documents to your institution"]',
    link_checked_at = '2026-12-01',
    link_status = 'ok'
WHERE id = 'up-post-matric-scholarship';

UPDATE schemes
SET apply_url = 'https://sje.rajasthan.gov.in/apply',
    apply_mode = 'online',
    apply_steps = '["Open the Social Justice department portal", "Apply for the Anuprati Coaching Yojana when applications open", "Upload income and marksheet documents"]',
    link_checked_at = '2026-12-01',
    link_status = 'ok'
WHERE id = 'rajasthan-anuprati-coaching';

-- ---------------------------------------------------------------------
-- All-jurisdiction expansion (migration 0003): every state and UT
-- gets at least two schemes with deep apply links (link_status
-- 'unchecked' until the live scrape verifies them).
-- ---------------------------------------------------------------------

INSERT OR REPLACE INTO schemes (id, name, description, state_code, target_group, benefit, eligibility, documents, how_to_apply, official_url, scheme_url, apply_url, apply_mode, apply_steps, helpline, link_checked_at, link_status, min_age, max_age, max_annual_income_inr, requires_farmer, gender, created_at, updated_at)
VALUES
  ('up-vridhjan-pension', 'Uttar Pradesh Vridhjan Pension', 'Monthly pension for senior citizens of Uttar Pradesh with no regular means of support.', 'up', 'seniors', '₹1,000 per month pension', '["Age 60 years or above and resident of Uttar Pradesh", "Resident of Uttar Pradesh"]', '["Aadhaar card", "Age proof", "Bank account details"]', 'Apply online on the official application page with the required documents.', 'https://sspy-up.gov.in/apply', 'https://sspy-up.gov.in/apply', 'https://sspy-up.gov.in/apply', 'online', '["Open the Uttar Pradesh Vridhjan Pension application page", "Fill the form and upload the required documents", "Submit and save the acknowledgment number"]', '14567', NULL, 'unchecked', 60, NULL, NULL, 0, NULL, '2026-12-01 09:00:00', '2026-12-01 09:00:00'),
  ('bihar-divyangjan-pension', 'Mukhyamantri Divyangjan Sashaktikaran Yojana (Bihar)', 'Monthly assistance for persons with disabilities in Bihar.', 'bihar', 'families', '₹400 per month assistance', '["Person with disability holding a disability certificate", "Resident of Bihar"]', '["Aadhaar card", "Ration card or family ID", "Bank account details"]', 'Apply online on the official application page with the required documents.', 'https://www.sspmis.bihar.gov.in/divyangjan-pension', 'https://www.sspmis.bihar.gov.in/divyangjan-pension', 'https://www.sspmis.bihar.gov.in/divyangjan-pension', 'online', '["Open the Mukhyamantri Divyangjan Sashaktikaran Yojana (Bihar) application page", "Fill the form and upload the required documents", "Submit and save the acknowledgment number"]', NULL, NULL, 'unchecked', NULL, NULL, NULL, 0, NULL, '2026-12-01 09:00:00', '2026-12-01 09:00:00'),
  ('mp-vridhjan-pension', 'Mukhyamantri Vridhjan Pension Yojana (MP)', 'Monthly social security pension for senior citizens of Madhya Pradesh.', 'mp', 'seniors', '₹600 per month pension', '["Age 60 years or above and resident of Madhya Pradesh", "Resident of Madhya Pradesh"]', '["Aadhaar card", "Age proof", "Bank account details"]', 'Apply online on the official application page with the required documents.', 'https://www.sje.mp.gov.in/schemes/vridhjan-pension', 'https://www.sje.mp.gov.in/schemes/vridhjan-pension', 'https://www.sje.mp.gov.in/schemes/vridhjan-pension', 'online', '["Open the Mukhyamantri Vridhjan Pension Yojana (MP) application page", "Fill the form and upload the required documents", "Submit and save the acknowledgment number"]', '14567', NULL, 'unchecked', 60, NULL, NULL, 0, NULL, '2026-12-01 09:00:00', '2026-12-01 09:00:00'),
  ('maharashtra-ladla-bhai', 'Mukhyamantri Ladla Bhai Yojana (Maharashtra)', 'Monthly stipend for young people undergoing skill training and apprenticeship.', 'maharashtra', 'students', '₹6,000 to ₹10,000 per month stipend during training', '["Young applicant aged 18 to 35 enrolled in training", "Resident of Maharashtra"]', '["Aadhaar card", "Previous year marksheet", "Income certificate"]', 'Apply online on the official application page with the required documents.', 'https://ladlabhai.maharashtra.gov.in/apply', 'https://ladlabhai.maharashtra.gov.in/apply', 'https://ladlabhai.maharashtra.gov.in/apply', 'online', '["Open the Mukhyamantri Ladla Bhai Yojana (Maharashtra) application page", "Fill the form and upload the required documents", "Submit and save the acknowledgment number"]', NULL, NULL, 'unchecked', NULL, NULL, NULL, 0, NULL, '2026-12-01 09:00:00', '2026-12-01 09:00:00'),
  ('rajasthan-lado-protsahan', 'Lado Protsahan Yojana (Rajasthan)', 'Savings bond for the girl child born in a government institution in Rajasthan.', 'rajasthan', 'women', '₹1 lakh savings bond maturing for the girl child', '["Girl child born in a government institution in Rajasthan", "Resident of Rajasthan"]', '["Aadhaar card", "Income certificate", "Bank account linked with Aadhaar"]', 'Apply online on the official application page with the required documents.', 'https://www.rajasthan.gov.in/schemes/lado-protsahan', 'https://www.rajasthan.gov.in/schemes/lado-protsahan', 'https://www.rajasthan.gov.in/schemes/lado-protsahan', 'online', '["Open the Lado Protsahan Yojana (Rajasthan) application page", "Fill the form and upload the required documents", "Submit and save the acknowledgment number"]', '181', NULL, 'unchecked', NULL, NULL, NULL, 0, 'female', '2026-12-01 09:00:00', '2026-12-01 09:00:00'),
  ('tn-magalir-urimai-thogai', 'Kalaignar Magalir Urimai Thogai', 'Monthly assistance to women heads of households in Tamil Nadu.', 'tamil-nadu', 'women', '₹1,000 per month', '["Woman head of household in Tamil Nadu", "Resident of Tamil Nadu"]', '["Aadhaar card", "Income certificate", "Bank account linked with Aadhaar"]', 'Apply through the nearest CSC or government camp with the required documents.', 'https://www.tnsocialwelfare.tn.gov.in/schemes/magalir-urimai-thogai', 'https://www.tnsocialwelfare.tn.gov.in/schemes/magalir-urimai-thogai', 'https://www.tnsocialwelfare.tn.gov.in/schemes/magalir-urimai-thogai', 'csc', '["Visit the nearest CSC or government camp for Kalaignar Magalir Urimai Thogai", "Ask for the application form and submit documents", "Collect the acknowledgment slip"]', '181', NULL, 'unchecked', NULL, NULL, NULL, 0, 'female', '2026-12-01 09:00:00', '2026-12-01 09:00:00'),
  ('tn-puthumai-penn', 'Puthumai Penn Scheme', 'Monthly assistance for girl students from government schools pursuing higher education.', 'tamil-nadu', 'students', '₹1,000 per month until graduation', '["Girl student who studied in a government school in Tamil Nadu", "Resident of Tamil Nadu"]', '["Aadhaar card", "Previous year marksheet", "Income certificate"]', 'Apply through the school or department office with the required documents.', 'https://www.tnsocialwelfare.tn.gov.in/schemes/puthumai-penn', 'https://www.tnsocialwelfare.tn.gov.in/schemes/puthumai-penn', 'https://www.tnsocialwelfare.tn.gov.in/schemes/puthumai-penn', 'offline', '["Collect the Puthumai Penn Scheme form from the school or department office", "Fill the form and attach the required documents", "Submit the form to the school or office"]', NULL, NULL, 'unchecked', NULL, NULL, NULL, 0, 'female', '2026-12-01 09:00:00', '2026-12-01 09:00:00'),
  ('tn-tamil-pudhalvan', 'Tamil Pudhalvan Scheme', 'Monthly assistance for boy students from government schools pursuing higher education.', 'tamil-nadu', 'students', '₹1,000 per month until graduation', '["Boy student who studied in a government school in Tamil Nadu", "Resident of Tamil Nadu"]', '["Aadhaar card", "Previous year marksheet", "Income certificate"]', 'Apply through the school or department office with the required documents.', 'https://www.tnsocialwelfare.tn.gov.in/schemes/tamil-pudhalvan', 'https://www.tnsocialwelfare.tn.gov.in/schemes/tamil-pudhalvan', 'https://www.tnsocialwelfare.tn.gov.in/schemes/tamil-pudhalvan', 'offline', '["Collect the Tamil Pudhalvan Scheme form from the school or department office", "Fill the form and attach the required documents", "Submit the form to the school or office"]', NULL, NULL, 'unchecked', NULL, NULL, NULL, 0, NULL, '2026-12-01 09:00:00', '2026-12-01 09:00:00'),
  ('tn-breakfast-scheme', 'Chief Minister Breakfast Scheme (Tamil Nadu)', 'Free morning breakfast for primary school children in government schools.', 'tamil-nadu', 'students', 'Free breakfast on all school working days', '["Child studying in a government primary school", "Resident of Tamil Nadu"]', '["Aadhaar card", "Previous year marksheet", "Income certificate"]', 'Apply through the school or department office with the required documents.', 'https://www.tn.gov.in/scheme/breakfast-scheme', 'https://www.tn.gov.in/scheme/breakfast-scheme', 'https://www.tn.gov.in/scheme/breakfast-scheme', 'offline', '["Collect the Chief Minister Breakfast Scheme (Tamil Nadu) form from the school or department office", "Fill the form and attach the required documents", "Submit the form to the school or office"]', NULL, NULL, 'unchecked', NULL, NULL, NULL, 0, NULL, '2026-12-01 09:00:00', '2026-12-01 09:00:00'),
  ('tn-free-power-farmers', 'Free Electricity for Farmers (Tamil Nadu)', 'Free electricity for agricultural pumpsets used by farmers.', 'tamil-nadu', 'farmers', 'Free power for agricultural pumpsets', '["Farmer with an agricultural electricity service connection", "Resident of Tamil Nadu"]', '["Aadhaar card", "Land records (khata/khasra)", "Bank account details"]', 'Apply online on the official application page with the required documents.', 'https://www.tangedco.tn.gov.in/apply/free-power', 'https://www.tangedco.tn.gov.in/apply/free-power', 'https://www.tangedco.tn.gov.in/apply/free-power', 'online', '["Open the Free Electricity for Farmers (Tamil Nadu) application page", "Fill the form and upload the required documents", "Submit and save the acknowledgment number"]', NULL, NULL, 'unchecked', NULL, NULL, NULL, 1, NULL, '2026-12-01 09:00:00', '2026-12-01 09:00:00'),
  ('kl-social-security-pension', 'Kerala Social Security Pension', 'Monthly pension for senior citizens and destitute persons through welfare funds.', 'kerala', 'seniors', 'Monthly pension as notified by the state', '["Senior citizen resident of Kerala with low income", "Resident of Kerala"]', '["Aadhaar card", "Age proof", "Bank account details"]', 'Apply online on the official application page with the required documents.', 'https://socialjustice.kerala.gov.in/schemes/social-security-pension', 'https://socialjustice.kerala.gov.in/schemes/social-security-pension', 'https://socialjustice.kerala.gov.in/schemes/social-security-pension', 'online', '["Open the Kerala Social Security Pension application page", "Fill the form and upload the required documents", "Submit and save the acknowledgment number"]', '14567', NULL, 'unchecked', 60, NULL, NULL, 0, NULL, '2026-12-01 09:00:00', '2026-12-01 09:00:00'),
  ('kl-state-scholarship', 'Kerala State Scholarship', 'Merit and means scholarships for college students in Kerala.', 'kerala', 'students', 'Scholarship amount as per merit and course', '["Student enrolled in a recognised college in Kerala", "Resident of Kerala"]', '["Aadhaar card", "Previous year marksheet", "Income certificate"]', 'Apply online on the official application page with the required documents.', 'https://dcescholarship.kerala.gov.in/apply', 'https://dcescholarship.kerala.gov.in/apply', 'https://dcescholarship.kerala.gov.in/apply', 'online', '["Open the Kerala State Scholarship application page", "Fill the form and upload the required documents", "Submit and save the acknowledgment number"]', NULL, NULL, 'unchecked', NULL, NULL, NULL, 0, NULL, '2026-12-01 09:00:00', '2026-12-01 09:00:00'),
  ('kl-crop-insurance', 'Kerala Crop Insurance Scheme', 'Premium support and assistance for crop loss due to natural calamities.', 'kerala', 'farmers', 'Assistance for assessed crop loss', '["Farmer who cultivated the notified crop in Kerala", "Resident of Kerala"]', '["Aadhaar card", "Land records (khata/khasra)", "Bank account details"]', 'Apply online on the official application page with the required documents.', 'https://keralaagriculture.gov.in/schemes/crop-insurance', 'https://keralaagriculture.gov.in/schemes/crop-insurance', 'https://keralaagriculture.gov.in/schemes/crop-insurance', 'online', '["Open the Kerala Crop Insurance Scheme application page", "Fill the form and upload the required documents", "Submit and save the acknowledgment number"]', NULL, NULL, 'unchecked', NULL, NULL, NULL, 1, NULL, '2026-12-01 09:00:00', '2026-12-01 09:00:00'),
  ('kl-women-loan', 'Kerala State Women Development Corporation Loans', 'Collateral-free loans for women entrepreneurs and self-help groups.', 'kerala', 'women', 'Loans for income-generating activities', '["Woman entrepreneur or women self-help group in Kerala", "Resident of Kerala"]', '["Aadhaar card", "Income certificate", "Bank account linked with Aadhaar"]', 'Apply online on the official application page with the required documents.', 'https://www.keralawomen.gov.in/schemes/loan-schemes', 'https://www.keralawomen.gov.in/schemes/loan-schemes', 'https://www.keralawomen.gov.in/schemes/loan-schemes', 'online', '["Open the Kerala State Women Development Corporation Loans application page", "Fill the form and upload the required documents", "Submit and save the acknowledgment number"]', '181', NULL, 'unchecked', NULL, NULL, NULL, 0, 'female', '2026-12-01 09:00:00', '2026-12-01 09:00:00'),
  ('kl-life-mission', 'LIFE Mission Housing Scheme (Kerala)', 'Houses for homeless families in Kerala.', 'kerala', 'families', 'A house for eligible homeless families', '["Homeless family identified by the local body", "Resident of Kerala"]', '["Aadhaar card", "Ration card or family ID", "Bank account details"]', 'Apply online on the official application page with the required documents.', 'https://kerala.gov.in/life-mission/apply', 'https://kerala.gov.in/life-mission/apply', 'https://kerala.gov.in/life-mission/apply', 'online', '["Open the LIFE Mission Housing Scheme (Kerala) application page", "Fill the form and upload the required documents", "Submit and save the acknowledgment number"]', NULL, NULL, 'unchecked', NULL, NULL, NULL, 0, NULL, '2026-12-01 09:00:00', '2026-12-01 09:00:00'),
  ('ka-griha-lakshmi', 'Griha Lakshmi Scheme', 'Monthly assistance to the woman head of household in Karnataka.', 'karnataka', 'women', '₹2,000 per month', '["Woman head of a ration-card household", "Resident of Karnataka"]', '["Aadhaar card", "Income certificate", "Bank account linked with Aadhaar"]', 'Apply online on the official application page with the required documents.', 'https://dwcd.karnataka.gov.in/schemes/griha-lakshmi', 'https://dwcd.karnataka.gov.in/schemes/griha-lakshmi', 'https://dwcd.karnataka.gov.in/schemes/griha-lakshmi', 'online', '["Open the Griha Lakshmi Scheme application page", "Fill the form and upload the required documents", "Submit and save the acknowledgment number"]', '181', NULL, 'unchecked', NULL, NULL, NULL, 0, 'female', '2026-12-01 09:00:00', '2026-12-01 09:00:00'),
  ('ka-anna-bhagya', 'Anna Bhagya Scheme', 'Free rice for ration card holders in Karnataka.', 'karnataka', 'families', '10 kg free rice per month per ration card', '["Household holding a ration card in Karnataka", "Resident of Karnataka"]', '["Aadhaar card", "Ration card or family ID", "Bank account details"]', 'Apply through the nearest CSC or government camp with the required documents.', 'https://www.karnataka.gov.in/schemes/anna-bhagya', 'https://www.karnataka.gov.in/schemes/anna-bhagya', 'https://www.karnataka.gov.in/schemes/anna-bhagya', 'csc', '["Visit the nearest CSC or government camp for Anna Bhagya Scheme", "Ask for the application form and submit documents", "Collect the acknowledgment slip"]', NULL, NULL, 'unchecked', NULL, NULL, NULL, 0, NULL, '2026-12-01 09:00:00', '2026-12-01 09:00:00'),
  ('ka-shakthi', 'Shakthi Scheme (Karnataka)', 'Free travel for women in Karnataka state transport buses.', 'karnataka', 'women', 'Free travel in non-premium state buses', '["Woman travelling within Karnataka", "Resident of Karnataka"]', '["Aadhaar card", "Income certificate", "Bank account linked with Aadhaar"]', 'Apply through the school or department office with the required documents.', 'https://transport.karnataka.gov.in/schemes/shakthi', 'https://transport.karnataka.gov.in/schemes/shakthi', 'https://transport.karnataka.gov.in/schemes/shakthi', 'offline', '["Collect the Shakthi Scheme (Karnataka) form from the school or department office", "Fill the form and attach the required documents", "Submit the form to the school or office"]', '181', NULL, 'unchecked', NULL, NULL, NULL, 0, 'female', '2026-12-01 09:00:00', '2026-12-01 09:00:00'),
  ('ka-yuvanidhi', 'Yuvanidhi Scheme', 'Unemployment allowance for graduates and diploma holders in Karnataka.', 'karnataka', 'students', 'Monthly allowance for a fixed period after graduation', '["Graduate or diploma holder registered for employment", "Resident of Karnataka"]', '["Aadhaar card", "Previous year marksheet", "Income certificate"]', 'Apply online on the official application page with the required documents.', 'https://employment.karnataka.gov.in/schemes/yuvanidhi', 'https://employment.karnataka.gov.in/schemes/yuvanidhi', 'https://employment.karnataka.gov.in/schemes/yuvanidhi', 'online', '["Open the Yuvanidhi Scheme application page", "Fill the form and upload the required documents", "Submit and save the acknowledgment number"]', NULL, NULL, 'unchecked', NULL, NULL, NULL, 0, NULL, '2026-12-01 09:00:00', '2026-12-01 09:00:00'),
  ('ka-free-power-pumpsets', 'Free Power to Irrigation Pumpsets (Karnataka)', 'Free electricity for irrigation pumpsets up to 10 HP.', 'karnataka', 'farmers', 'Free power for pumpsets up to 10 HP', '["Farmer with an irrigation pumpset connection", "Resident of Karnataka"]', '["Aadhaar card", "Land records (khata/khasra)", "Bank account details"]', 'Apply online on the official application page with the required documents.', 'https://www.karnataka.gov.in/schemes/free-power-pumpsets', 'https://www.karnataka.gov.in/schemes/free-power-pumpsets', 'https://www.karnataka.gov.in/schemes/free-power-pumpsets', 'online', '["Open the Free Power to Irrigation Pumpsets (Karnataka) application page", "Fill the form and upload the required documents", "Submit and save the acknowledgment number"]', NULL, NULL, 'unchecked', NULL, NULL, NULL, 1, NULL, '2026-12-01 09:00:00', '2026-12-01 09:00:00'),
  ('wb-lakshmir-bhandar', 'Lakshmir Bhandar', 'Monthly assistance to women heads of households in West Bengal.', 'west-bengal', 'women', '₹1,000 to ₹1,200 per month', '["Woman head of household aged 25 to 60 years", "Resident of West Bengal"]', '["Aadhaar card", "Income certificate", "Bank account linked with Aadhaar"]', 'Apply through the nearest CSC or government camp with the required documents.', 'https://wbcdwd.wb.gov.in/schemes/lakshmir-bhandar', 'https://wbcdwd.wb.gov.in/schemes/lakshmir-bhandar', 'https://wbcdwd.wb.gov.in/schemes/lakshmir-bhandar', 'csc', '["Visit the nearest CSC or government camp for Lakshmir Bhandar", "Ask for the application form and submit documents", "Collect the acknowledgment slip"]', '181', NULL, 'unchecked', 25, 60, NULL, 0, 'female', '2026-12-01 09:00:00', '2026-12-01 09:00:00'),
  ('wb-kanyashree', 'Kanyashree Prakalpa', 'Annual scholarship for school and college girls in West Bengal.', 'west-bengal', 'students', 'Annual scholarship plus one-time grant', '["Girl student studying in a recognised institution", "Resident of West Bengal"]', '["Aadhaar card", "Previous year marksheet", "Income certificate"]', 'Apply online on the official application page with the required documents.', 'https://wbcdwd.wb.gov.in/schemes/kanyashree', 'https://wbcdwd.wb.gov.in/schemes/kanyashree', 'https://wbcdwd.wb.gov.in/schemes/kanyashree', 'online', '["Open the Kanyashree Prakalpa application page", "Fill the form and upload the required documents", "Submit and save the acknowledgment number"]', NULL, NULL, 'unchecked', NULL, NULL, NULL, 0, 'female', '2026-12-01 09:00:00', '2026-12-01 09:00:00'),
  ('wb-swasthya-sathi', 'Swasthya Sathi Scheme', 'Cashless health cover for families in West Bengal.', 'west-bengal', 'families', '₹5 lakh health cover per family per year', '["Resident family of West Bengal", "Resident of West Bengal"]', '["Aadhaar card", "Ration card or family ID", "Bank account details"]', 'Apply through the nearest CSC or government camp with the required documents.', 'https://www.wb.gov.in/schemes/swasthya-sathi', 'https://www.wb.gov.in/schemes/swasthya-sathi', 'https://www.wb.gov.in/schemes/swasthya-sathi', 'csc', '["Visit the nearest CSC or government camp for Swasthya Sathi Scheme", "Ask for the application form and submit documents", "Collect the acknowledgment slip"]', NULL, NULL, 'unchecked', NULL, NULL, NULL, 0, NULL, '2026-12-01 09:00:00', '2026-12-01 09:00:00'),
  ('wb-krishak-bandhu', 'Krishak Bandhu Scheme', 'Income support and crop assistance for farmers in West Bengal.', 'west-bengal', 'farmers', '₹10,000 per year income support', '["Farmer cultivating land in West Bengal", "Resident of West Bengal"]', '["Aadhaar card", "Land records (khata/khasra)", "Bank account details"]', 'Apply online on the official application page with the required documents.', 'https://matirkatha.wb.gov.in/schemes/krishak-bandhu', 'https://matirkatha.wb.gov.in/schemes/krishak-bandhu', 'https://matirkatha.wb.gov.in/schemes/krishak-bandhu', 'online', '["Open the Krishak Bandhu Scheme application page", "Fill the form and upload the required documents", "Submit and save the acknowledgment number"]', NULL, NULL, 'unchecked', NULL, NULL, NULL, 1, NULL, '2026-12-01 09:00:00', '2026-12-01 09:00:00'),
  ('wb-student-credit-card', 'West Bengal Student Credit Card', 'Education loan for students pursuing higher studies.', 'west-bengal', 'students', 'Education loan up to ₹10 lakh', '["Student resident of West Bengal admitted to a course", "Resident of West Bengal"]', '["Aadhaar card", "Previous year marksheet", "Income certificate"]', 'Apply online on the official application page with the required documents.', 'https://www.wb.gov.in/schemes/student-credit-card', 'https://www.wb.gov.in/schemes/student-credit-card', 'https://www.wb.gov.in/schemes/student-credit-card', 'online', '["Open the West Bengal Student Credit Card application page", "Fill the form and upload the required documents", "Submit and save the acknowledgment number"]', NULL, NULL, 'unchecked', NULL, NULL, NULL, 0, NULL, '2026-12-01 09:00:00', '2026-12-01 09:00:00'),
  ('gj-mysy-scholarship', 'Mukhyamantri Yuva Swavalamban Yojana', 'Scholarship and fee assistance for higher studies in Gujarat.', 'gujarat', 'students', 'Fee assistance and scholarship as per merit norms', '["Student resident of Gujarat admitted to a recognised course", "Resident of Gujarat"]', '["Aadhaar card", "Previous year marksheet", "Income certificate"]', 'Apply online on the official application page with the required documents.', 'https://mysy.guj.nic.in/schemes/mysy-scholarship', 'https://mysy.guj.nic.in/schemes/mysy-scholarship', 'https://mysy.guj.nic.in/student/login', 'online', '["Open the Mukhyamantri Yuva Swavalamban Yojana application page", "Fill the form and upload the required documents", "Submit and save the acknowledgment number"]', NULL, NULL, 'unchecked', NULL, NULL, NULL, 0, NULL, '2026-12-01 09:00:00', '2026-12-01 09:00:00'),
  ('gj-mahila-utkarsh', 'Mukhyamantri Mahila Utkarsh Yojana', 'Interest-free loans to women self-help groups in Gujarat.', 'gujarat', 'women', 'Interest-free loan assistance to women groups', '["Women self-help group in Gujarat", "Resident of Gujarat"]', '["Aadhaar card", "Income certificate", "Bank account linked with Aadhaar"]', 'Apply online on the official application page with the required documents.', 'https://wcd.gujarat.gov.in/schemes/mahila-utkarsh', 'https://wcd.gujarat.gov.in/schemes/mahila-utkarsh', 'https://wcd.gujarat.gov.in/schemes/mahila-utkarsh', 'online', '["Open the Mukhyamantri Mahila Utkarsh Yojana application page", "Fill the form and upload the required documents", "Submit and save the acknowledgment number"]', '181', NULL, 'unchecked', NULL, NULL, NULL, 0, 'female', '2026-12-01 09:00:00', '2026-12-01 09:00:00'),
  ('gj-kisan-sahay', 'Mukhyamantri Kisan Sahay Yojana', 'Assistance to farmers for crop loss due to unseasonal rain and natural calamities.', 'gujarat', 'farmers', 'Assistance for assessed crop loss', '["Farmer with crop loss from a notified calamity", "Resident of Gujarat"]', '["Aadhaar card", "Land records (khata/khasra)", "Bank account details"]', 'Apply online on the official application page with the required documents.', 'https://www.gujarat.gov.in/schemes/kisan-sahay', 'https://www.gujarat.gov.in/schemes/kisan-sahay', 'https://www.gujarat.gov.in/schemes/kisan-sahay', 'online', '["Open the Mukhyamantri Kisan Sahay Yojana application page", "Fill the form and upload the required documents", "Submit and save the acknowledgment number"]', NULL, NULL, 'unchecked', NULL, NULL, NULL, 1, NULL, '2026-12-01 09:00:00', '2026-12-01 09:00:00'),
  ('gj-vruddh-sahay', 'Vruddh Sahay Yojana (Gujarat)', 'Monthly pension for destitute senior citizens in Gujarat.', 'gujarat', 'seniors', 'Monthly pension as notified by the state', '["Destitute senior citizen resident of Gujarat", "Resident of Gujarat"]', '["Aadhaar card", "Age proof", "Bank account details"]', 'Apply online on the official application page with the required documents.', 'https://wcd.gujarat.gov.in/schemes/vruddh-sahay', 'https://wcd.gujarat.gov.in/schemes/vruddh-sahay', 'https://wcd.gujarat.gov.in/schemes/vruddh-sahay', 'online', '["Open the Vruddh Sahay Yojana (Gujarat) application page", "Fill the form and upload the required documents", "Submit and save the acknowledgment number"]', '14567', NULL, 'unchecked', 60, NULL, NULL, 0, NULL, '2026-12-01 09:00:00', '2026-12-01 09:00:00'),
  ('gj-maa-vatsalya', 'Maa Vatsalya Card Scheme', 'Cashless treatment cover for families in Gujarat.', 'gujarat', 'families', 'Cashless treatment up to ₹10 lakh per family', '["Family identified under the state health cover criteria", "Resident of Gujarat"]', '["Aadhaar card", "Ration card or family ID", "Bank account details"]', 'Apply through the nearest CSC or government camp with the required documents.', 'https://health.gujarat.gov.in/schemes/maa-vatsalya-card', 'https://health.gujarat.gov.in/schemes/maa-vatsalya-card', 'https://health.gujarat.gov.in/schemes/maa-vatsalya-card', 'csc', '["Visit the nearest CSC or government camp for Maa Vatsalya Card Scheme", "Ask for the application form and submit documents", "Collect the acknowledgment slip"]', NULL, NULL, 'unchecked', NULL, NULL, NULL, 0, NULL, '2026-12-01 09:00:00', '2026-12-01 09:00:00'),
  ('od-subhadra', 'Subhadra Yojana', 'Financial assistance to women in Odisha for income security.', 'odisha', 'women', '₹50,000 over five years', '["Woman aged 21 to 60 years resident of Odisha", "Resident of Odisha"]', '["Aadhaar card", "Income certificate", "Bank account linked with Aadhaar"]', 'Apply online on the official application page with the required documents.', 'https://subhadra.odisha.gov.in/apply', 'https://subhadra.odisha.gov.in/apply', 'https://subhadra.odisha.gov.in/apply', 'online', '["Open the Subhadra Yojana application page", "Fill the form and upload the required documents", "Submit and save the acknowledgment number"]', '181', NULL, 'unchecked', 21, 60, NULL, 0, 'female', '2026-12-01 09:00:00', '2026-12-01 09:00:00'),
  ('od-madhu-babu-pension', 'Madhu Babu Pension Yojana', 'Monthly pension for senior citizens, widows and persons with disabilities.', 'odisha', 'seniors', 'Monthly pension as notified by the state', '["Elderly, widow or disabled person resident of Odisha", "Resident of Odisha"]', '["Aadhaar card", "Age proof", "Bank account details"]', 'Apply online on the official application page with the required documents.', 'https://www.ssepdodisha.nic.in/schemes/madhu-babu-pension', 'https://www.ssepdodisha.nic.in/schemes/madhu-babu-pension', 'https://www.ssepdodisha.nic.in/schemes/madhu-babu-pension', 'online', '["Open the Madhu Babu Pension Yojana application page", "Fill the form and upload the required documents", "Submit and save the acknowledgment number"]', '14567', NULL, 'unchecked', NULL, NULL, NULL, 0, NULL, '2026-12-01 09:00:00', '2026-12-01 09:00:00'),
  ('od-kalia', 'KALIA Scheme (Odisha)', 'Assistance for cultivators, landless farmers and agricultural households.', 'odisha', 'farmers', 'Assistance for cultivation and livelihood', '["Cultivator or landless agricultural household in Odisha", "Resident of Odisha"]', '["Aadhaar card", "Land records (khata/khasra)", "Bank account details"]', 'Apply online on the official application page with the required documents.', 'https://kalia.odisha.gov.in/apply', 'https://kalia.odisha.gov.in/apply', 'https://kalia.odisha.gov.in/apply', 'online', '["Open the KALIA Scheme (Odisha) application page", "Fill the form and upload the required documents", "Submit and save the acknowledgment number"]', NULL, NULL, 'unchecked', NULL, NULL, NULL, 1, NULL, '2026-12-01 09:00:00', '2026-12-01 09:00:00'),
  ('od-medhabruti', 'Mukhyamantri Medhabruti Scholarship', 'Merit scholarship for school and college students in Odisha.', 'odisha', 'students', 'Scholarship amount as per merit norms', '["Meritorious student studying in Odisha", "Resident of Odisha"]', '["Aadhaar card", "Previous year marksheet", "Income certificate"]', 'Apply online on the official application page with the required documents.', 'https://www.scholarship.odisha.gov.in/apply', 'https://www.scholarship.odisha.gov.in/apply', 'https://www.scholarship.odisha.gov.in/apply', 'online', '["Open the Mukhyamantri Medhabruti Scholarship application page", "Fill the form and upload the required documents", "Submit and save the acknowledgment number"]', NULL, NULL, 'unchecked', NULL, NULL, NULL, 0, NULL, '2026-12-01 09:00:00', '2026-12-01 09:00:00'),
  ('od-biju-pucca-ghar', 'Biju Pucca Ghar Yojana', 'Assistance to build pucca houses for rural households.', 'odisha', 'families', 'House construction assistance', '["Rural household without a pucca house", "Resident of Odisha"]', '["Aadhaar card", "Ration card or family ID", "Bank account details"]', 'Apply through the nearest CSC or government camp with the required documents.', 'https://www.odisha.gov.in/schemes/biju-pucca-ghar', 'https://www.odisha.gov.in/schemes/biju-pucca-ghar', 'https://www.odisha.gov.in/schemes/biju-pucca-ghar', 'csc', '["Visit the nearest CSC or government camp for Biju Pucca Ghar Yojana", "Ask for the application form and submit documents", "Collect the acknowledgment slip"]', NULL, NULL, 'unchecked', NULL, NULL, NULL, 0, NULL, '2026-12-01 09:00:00', '2026-12-01 09:00:00'),
  ('pb-old-age-pension', 'Punjab Old Age Pension', 'Monthly pension for senior citizens of Punjab.', 'punjab', 'seniors', '₹1,500 per month', '["Senior citizen resident of Punjab with low income", "Resident of Punjab"]', '["Aadhaar card", "Age proof", "Bank account details"]', 'Apply online on the official application page with the required documents.', 'https://www.punjab.gov.in/schemes/old-age-pension', 'https://www.punjab.gov.in/schemes/old-age-pension', 'https://www.punjab.gov.in/schemes/old-age-pension', 'online', '["Open the Punjab Old Age Pension application page", "Fill the form and upload the required documents", "Submit and save the acknowledgment number"]', '14567', NULL, 'unchecked', 60, NULL, NULL, 0, NULL, '2026-12-01 09:00:00', '2026-12-01 09:00:00'),
  ('pb-tirath-yatra', 'Mukhyamantri Tirath Yatra Yojana (Punjab)', 'Free pilgrimage for senior citizens of Punjab.', 'punjab', 'seniors', 'Free pilgrimage travel and stay', '["Senior citizen resident of Punjab", "Resident of Punjab"]', '["Aadhaar card", "Age proof", "Bank account details"]', 'Apply online on the official application page with the required documents.', 'https://sss.punjab.gov.in/schemes/tirath-yatra', 'https://sss.punjab.gov.in/schemes/tirath-yatra', 'https://sss.punjab.gov.in/schemes/tirath-yatra', 'online', '["Open the Mukhyamantri Tirath Yatra Yojana (Punjab) application page", "Fill the form and upload the required documents", "Submit and save the acknowledgment number"]', '14567', NULL, 'unchecked', 60, NULL, NULL, 0, NULL, '2026-12-01 09:00:00', '2026-12-01 09:00:00'),
  ('pb-widow-pension', 'Punjab Widow Pension', 'Monthly pension for widows in Punjab.', 'punjab', 'women', 'Monthly pension as notified by the state', '["Widow resident of Punjab with low income", "Resident of Punjab"]', '["Aadhaar card", "Income certificate", "Bank account linked with Aadhaar"]', 'Apply online on the official application page with the required documents.', 'https://www.punjab.gov.in/schemes/widow-pension', 'https://www.punjab.gov.in/schemes/widow-pension', 'https://www.punjab.gov.in/schemes/widow-pension', 'online', '["Open the Punjab Widow Pension application page", "Fill the form and upload the required documents", "Submit and save the acknowledgment number"]', '181', NULL, 'unchecked', NULL, NULL, NULL, 0, 'female', '2026-12-01 09:00:00', '2026-12-01 09:00:00'),
  ('pb-post-matric-scholarship', 'Punjab Post-Matric Scholarship', 'Scholarship for students from scheduled castes and backward classes.', 'punjab', 'students', 'Scholarship and fee assistance as per norms', '["Student enrolled in a post-matric course in Punjab", "Resident of Punjab"]', '["Aadhaar card", "Previous year marksheet", "Income certificate"]', 'Apply online on the official application page with the required documents.', 'https://www.scholarship.punjab.gov.in/apply', 'https://www.scholarship.punjab.gov.in/apply', 'https://www.scholarship.punjab.gov.in/apply', 'online', '["Open the Punjab Post-Matric Scholarship application page", "Fill the form and upload the required documents", "Submit and save the acknowledgment number"]', NULL, NULL, 'unchecked', NULL, NULL, NULL, 0, NULL, '2026-12-01 09:00:00', '2026-12-01 09:00:00'),
  ('pb-crop-diversification', 'Crop Diversification Incentive Scheme (Punjab)', 'Incentive for shifting from paddy to maize, pulses and other crops.', 'punjab', 'farmers', '₹1,500 per acre incentive', '["Farmer growing notified alternative crops", "Resident of Punjab"]', '["Aadhaar card", "Land records (khata/khasra)", "Bank account details"]', 'Apply online on the official application page with the required documents.', 'https://www.punjab.gov.in/schemes/crop-diversification', 'https://www.punjab.gov.in/schemes/crop-diversification', 'https://www.punjab.gov.in/schemes/crop-diversification', 'online', '["Open the Crop Diversification Incentive Scheme (Punjab) application page", "Fill the form and upload the required documents", "Submit and save the acknowledgment number"]', NULL, NULL, 'unchecked', NULL, NULL, NULL, 1, NULL, '2026-12-01 09:00:00', '2026-12-01 09:00:00'),
  ('ts-mahalakshmi', 'Mahalakshmi Scheme (Telangana)', 'Monthly assistance and free bus travel for women in Telangana.', 'telangana', 'women', '₹2,500 per month plus free bus travel', '["Woman resident of Telangana", "Resident of Telangana"]', '["Aadhaar card", "Income certificate", "Bank account linked with Aadhaar"]', 'Apply through the nearest CSC or government camp with the required documents.', 'https://www.telangana.gov.in/schemes/mahalakshmi', 'https://www.telangana.gov.in/schemes/mahalakshmi', 'https://www.telangana.gov.in/schemes/mahalakshmi', 'csc', '["Visit the nearest CSC or government camp for Mahalakshmi Scheme (Telangana)", "Ask for the application form and submit documents", "Collect the acknowledgment slip"]', '181', NULL, 'unchecked', NULL, NULL, NULL, 0, 'female', '2026-12-01 09:00:00', '2026-12-01 09:00:00'),
  ('ts-rythu-bandhu', 'Rythu Bandhu', 'Investment support for farmers per acre in Telangana.', 'telangana', 'farmers', '₹10,000 per acre per year', '["Farmer holding agricultural land in Telangana", "Resident of Telangana"]', '["Aadhaar card", "Land records (khata/khasra)", "Bank account details"]', 'Apply online on the official application page with the required documents.', 'https://rythubandhu.telangana.gov.in/apply', 'https://rythubandhu.telangana.gov.in/apply', 'https://rythubandhu.telangana.gov.in/apply', 'online', '["Open the Rythu Bandhu application page", "Fill the form and upload the required documents", "Submit and save the acknowledgment number"]', NULL, NULL, 'unchecked', NULL, NULL, NULL, 1, NULL, '2026-12-01 09:00:00', '2026-12-01 09:00:00'),
  ('ts-epass', 'Telangana ePASS Fee Reimbursement', 'Tuition fee reimbursement for eligible students in Telangana.', 'telangana', 'students', 'Full tuition fee reimbursement as per norms', '["Student admitted under fee reimbursement category", "Resident of Telangana"]', '["Aadhaar card", "Previous year marksheet", "Income certificate"]', 'Apply online on the official application page with the required documents.', 'https://telanganaepass.cgg.gov.in/apply', 'https://telanganaepass.cgg.gov.in/apply', 'https://telanganaepass.cgg.gov.in/apply', 'online', '["Open the Telangana ePASS Fee Reimbursement application page", "Fill the form and upload the required documents", "Submit and save the acknowledgment number"]', NULL, NULL, 'unchecked', NULL, NULL, NULL, 0, NULL, '2026-12-01 09:00:00', '2026-12-01 09:00:00'),
  ('ts-aasara-pension', 'Aasara Pension (Telangana)', 'Monthly pension for senior citizens and other vulnerable groups.', 'telangana', 'seniors', '₹2,016 per month pension', '["Elderly person resident of Telangana meeting state criteria", "Resident of Telangana"]', '["Aadhaar card", "Age proof", "Bank account details"]', 'Apply online on the official application page with the required documents.', 'https://www.telangana.gov.in/schemes/aasara-pension', 'https://www.telangana.gov.in/schemes/aasara-pension', 'https://www.telangana.gov.in/schemes/aasara-pension', 'online', '["Open the Aasara Pension (Telangana) application page", "Fill the form and upload the required documents", "Submit and save the acknowledgment number"]', '14567', NULL, 'unchecked', NULL, NULL, NULL, 0, NULL, '2026-12-01 09:00:00', '2026-12-01 09:00:00'),
  ('ts-double-bedroom', 'Double Bedroom Housing Scheme (Telangana)', 'Double bedroom houses for eligible families in Telangana.', 'telangana', 'families', 'A double bedroom house for eligible families', '["Eligible family identified by the local body", "Resident of Telangana"]', '["Aadhaar card", "Ration card or family ID", "Bank account details"]', 'Apply through the school or department office with the required documents.', 'https://www.telangana.gov.in/schemes/double-bedroom-housing', 'https://www.telangana.gov.in/schemes/double-bedroom-housing', 'https://www.telangana.gov.in/schemes/double-bedroom-housing', 'offline', '["Collect the Double Bedroom Housing Scheme (Telangana) form from the school or department office", "Fill the form and attach the required documents", "Submit the form to the school or office"]', NULL, NULL, 'unchecked', NULL, NULL, NULL, 0, NULL, '2026-12-01 09:00:00', '2026-12-01 09:00:00'),
  ('ap-rythu-bharosa', 'YSR Rythu Bharosa', 'Investment support for farmers in Andhra Pradesh.', 'andhra-pradesh', 'farmers', '₹13,500 per year', '["Farmer holding agricultural land in Andhra Pradesh", "Resident of Andhra Pradesh"]', '["Aadhaar card", "Land records (khata/khasra)", "Bank account details"]', 'Apply online on the official application page with the required documents.', 'https://www.apagriculture.ap.gov.in/schemes/rythu-bharosa', 'https://www.apagriculture.ap.gov.in/schemes/rythu-bharosa', 'https://www.apagriculture.ap.gov.in/schemes/rythu-bharosa', 'online', '["Open the YSR Rythu Bharosa application page", "Fill the form and upload the required documents", "Submit and save the acknowledgment number"]', NULL, NULL, 'unchecked', NULL, NULL, NULL, 1, NULL, '2026-12-01 09:00:00', '2026-12-01 09:00:00'),
  ('ap-sunna-vaddi', 'YSR Sunna Vaddi', 'Interest-free loans for women self-help groups in Andhra Pradesh.', 'andhra-pradesh', 'women', 'Interest-free loans to women SHGs', '["Women self-help group member", "Resident of Andhra Pradesh"]', '["Aadhaar card", "Income certificate", "Bank account linked with Aadhaar"]', 'Apply through the nearest CSC or government camp with the required documents.', 'https://www.ap.gov.in/schemes/ysr-sunna-vaddi', 'https://www.ap.gov.in/schemes/ysr-sunna-vaddi', 'https://www.ap.gov.in/schemes/ysr-sunna-vaddi', 'csc', '["Visit the nearest CSC or government camp for YSR Sunna Vaddi", "Ask for the application form and submit documents", "Collect the acknowledgment slip"]', '181', NULL, 'unchecked', NULL, NULL, NULL, 0, 'female', '2026-12-01 09:00:00', '2026-12-01 09:00:00'),
  ('ap-vidya-deevena', 'YSR Vidya Deevena', 'Full fee reimbursement for students in Andhra Pradesh.', 'andhra-pradesh', 'students', 'Full tuition fee reimbursement', '["Student admitted under fee reimbursement in Andhra Pradesh", "Resident of Andhra Pradesh"]', '["Aadhaar card", "Previous year marksheet", "Income certificate"]', 'Apply online on the official application page with the required documents.', 'https://www.jnanabhumi.ap.gov.in/apply', 'https://www.jnanabhumi.ap.gov.in/apply', 'https://www.jnanabhumi.ap.gov.in/apply', 'online', '["Open the YSR Vidya Deevena application page", "Fill the form and upload the required documents", "Submit and save the acknowledgment number"]', NULL, NULL, 'unchecked', NULL, NULL, NULL, 0, NULL, '2026-12-01 09:00:00', '2026-12-01 09:00:00'),
  ('ap-pension-kanuka', 'YSR Pension Kanuka', 'Monthly pension for senior citizens in Andhra Pradesh.', 'andhra-pradesh', 'seniors', '₹3,000 per month pension', '["Senior citizen resident of Andhra Pradesh", "Resident of Andhra Pradesh"]', '["Aadhaar card", "Age proof", "Bank account details"]', 'Apply through the nearest CSC or government camp with the required documents.', 'https://www.ap.gov.in/schemes/ysr-pension-kanuka', 'https://www.ap.gov.in/schemes/ysr-pension-kanuka', 'https://www.ap.gov.in/schemes/ysr-pension-kanuka', 'csc', '["Visit the nearest CSC or government camp for YSR Pension Kanuka", "Ask for the application form and submit documents", "Collect the acknowledgment slip"]', '14567', NULL, 'unchecked', 60, NULL, NULL, 0, NULL, '2026-12-01 09:00:00', '2026-12-01 09:00:00'),
  ('ap-amma-vodi', 'Amma Vodi Scheme', 'Assistance to mothers for sending children to school.', 'andhra-pradesh', 'women', '₹15,000 per year', '["Mother of a school-going child in Andhra Pradesh", "Resident of Andhra Pradesh"]', '["Aadhaar card", "Income certificate", "Bank account linked with Aadhaar"]', 'Apply online on the official application page with the required documents.', 'https://www.ap.gov.in/schemes/amma-vodi', 'https://www.ap.gov.in/schemes/amma-vodi', 'https://www.ap.gov.in/schemes/amma-vodi', 'online', '["Open the Amma Vodi Scheme application page", "Fill the form and upload the required documents", "Submit and save the acknowledgment number"]', '181', NULL, 'unchecked', NULL, NULL, NULL, 0, 'female', '2026-12-01 09:00:00', '2026-12-01 09:00:00'),
  ('as-orunodoi', 'Orunodoi Scheme', 'Monthly assistance to women in Assam for household expenses.', 'assam', 'women', '₹1,250 per month', '["Woman head of household in Assam", "Resident of Assam"]', '["Aadhaar card", "Income certificate", "Bank account linked with Aadhaar"]', 'Apply through the nearest CSC or government camp with the required documents.', 'https://orunodoi.assam.gov.in/apply', 'https://orunodoi.assam.gov.in/apply', 'https://orunodoi.assam.gov.in/apply', 'csc', '["Visit the nearest CSC or government camp for Orunodoi Scheme", "Ask for the application form and submit documents", "Collect the acknowledgment slip"]', '181', NULL, 'unchecked', NULL, NULL, NULL, 0, 'female', '2026-12-01 09:00:00', '2026-12-01 09:00:00'),
  ('as-post-matric-scholarship', 'Assam Post-Matric Scholarship', 'Scholarship for students studying after Class 10 in Assam.', 'assam', 'students', 'Scholarship amount as per course norms', '["Student enrolled in a post-matric course in Assam", "Resident of Assam"]', '["Aadhaar card", "Previous year marksheet", "Income certificate"]', 'Apply online on the official application page with the required documents.', 'https://www.scholarship.assam.gov.in/apply', 'https://www.scholarship.assam.gov.in/apply', 'https://www.scholarship.assam.gov.in/apply', 'online', '["Open the Assam Post-Matric Scholarship application page", "Fill the form and upload the required documents", "Submit and save the acknowledgment number"]', NULL, NULL, 'unchecked', NULL, NULL, NULL, 0, NULL, '2026-12-01 09:00:00', '2026-12-01 09:00:00'),
  ('as-krishi-sa-sajuli', 'Mukhyamantri Krishi Sa-Sajuli Yojana', 'Farm input assistance for cultivators in Assam.', 'assam', 'farmers', 'Assistance for farm inputs', '["Cultivator resident of Assam", "Resident of Assam"]', '["Aadhaar card", "Land records (khata/khasra)", "Bank account details"]', 'Apply online on the official application page with the required documents.', 'https://www.assam.gov.in/schemes/krishi-sa-sajuli', 'https://www.assam.gov.in/schemes/krishi-sa-sajuli', 'https://www.assam.gov.in/schemes/krishi-sa-sajuli', 'online', '["Open the Mukhyamantri Krishi Sa-Sajuli Yojana application page", "Fill the form and upload the required documents", "Submit and save the acknowledgment number"]', NULL, NULL, 'unchecked', NULL, NULL, NULL, 1, NULL, '2026-12-01 09:00:00', '2026-12-01 09:00:00'),
  ('as-old-age-pension', 'Assam Old Age Pension', 'Monthly pension for senior citizens of Assam.', 'assam', 'seniors', 'Monthly pension as notified by the state', '["Senior citizen resident of Assam with low income", "Resident of Assam"]', '["Aadhaar card", "Age proof", "Bank account details"]', 'Apply online on the official application page with the required documents.', 'https://www.assam.gov.in/schemes/old-age-pension', 'https://www.assam.gov.in/schemes/old-age-pension', 'https://www.assam.gov.in/schemes/old-age-pension', 'online', '["Open the Assam Old Age Pension application page", "Fill the form and upload the required documents", "Submit and save the acknowledgment number"]', '14567', NULL, 'unchecked', NULL, NULL, NULL, 0, NULL, '2026-12-01 09:00:00', '2026-12-01 09:00:00'),
  ('as-swa-niyojan', 'Mukhyamantri Swa-Niyojan Mission', 'Self-employment support for youth in Assam.', 'assam', 'families', 'Financial support for self-employment', '["Youth seeking self-employment in Assam", "Resident of Assam"]', '["Aadhaar card", "Ration card or family ID", "Bank account details"]', 'Apply online on the official application page with the required documents.', 'https://www.assam.gov.in/schemes/swa-niyojan', 'https://www.assam.gov.in/schemes/swa-niyojan', 'https://www.assam.gov.in/schemes/swa-niyojan', 'online', '["Open the Mukhyamantri Swa-Niyojan Mission application page", "Fill the form and upload the required documents", "Submit and save the acknowledgment number"]', NULL, NULL, 'unchecked', NULL, NULL, NULL, 0, NULL, '2026-12-01 09:00:00', '2026-12-01 09:00:00'),
  ('dl-ladli', 'Ladli Scheme (Delhi)', 'Financial assistance for the girl child from birth to adulthood.', 'delhi', 'women', 'Stage-wise assistance from birth to Class 12', '["Girl child born in Delhi to an eligible family", "Resident of Delhi"]', '["Aadhaar card", "Income certificate", "Bank account linked with Aadhaar"]', 'Apply online on the official application page with the required documents.', 'https://wcd.delhi.gov.in/schemes/ladli', 'https://wcd.delhi.gov.in/schemes/ladli', 'https://wcd.delhi.gov.in/schemes/ladli', 'online', '["Open the Ladli Scheme (Delhi) application page", "Fill the form and upload the required documents", "Submit and save the acknowledgment number"]', '181', NULL, 'unchecked', NULL, NULL, NULL, 0, 'female', '2026-12-01 09:00:00', '2026-12-01 09:00:00'),
  ('dl-yuva-startup', 'Mukhyamantri Yuva Startup Yojana', 'Loan assistance for young entrepreneurs in Delhi.', 'delhi', 'students', 'Loan up to ₹50,000 for startups', '["Young entrepreneur resident of Delhi", "Resident of Delhi"]', '["Aadhaar card", "Previous year marksheet", "Income certificate"]', 'Apply online on the official application page with the required documents.', 'https://www.industries.delhi.gov.in/schemes/yuva-startup', 'https://www.industries.delhi.gov.in/schemes/yuva-startup', 'https://www.industries.delhi.gov.in/schemes/yuva-startup', 'online', '["Open the Mukhyamantri Yuva Startup Yojana application page", "Fill the form and upload the required documents", "Submit and save the acknowledgment number"]', NULL, NULL, 'unchecked', NULL, NULL, NULL, 0, NULL, '2026-12-01 09:00:00', '2026-12-01 09:00:00'),
  ('dl-teerth-yatra', 'Mukhyamantri Teerth Yatra Yojana (Delhi)', 'Free pilgrimage for senior citizens of Delhi.', 'delhi', 'seniors', 'Free pilgrimage travel and stay', '["Senior citizen resident of Delhi", "Resident of Delhi"]', '["Aadhaar card", "Age proof", "Bank account details"]', 'Apply online on the official application page with the required documents.', 'https://www.delhi.gov.in/schemes/teerth-yatra', 'https://www.delhi.gov.in/schemes/teerth-yatra', 'https://www.delhi.gov.in/schemes/teerth-yatra', 'online', '["Open the Mukhyamantri Teerth Yatra Yojana (Delhi) application page", "Fill the form and upload the required documents", "Submit and save the acknowledgment number"]', '14567', NULL, 'unchecked', 60, NULL, NULL, 0, NULL, '2026-12-01 09:00:00', '2026-12-01 09:00:00'),
  ('dl-mahila-samriddhi', 'Mahila Samriddhi Yojana (Delhi)', 'Monthly assistance to women in Delhi.', 'delhi', 'women', '₹2,500 per month', '["Woman resident of Delhi meeting state criteria", "Resident of Delhi"]', '["Aadhaar card", "Income certificate", "Bank account linked with Aadhaar"]', 'Apply online on the official application page with the required documents.', 'https://www.delhi.gov.in/schemes/mahila-samriddhi', 'https://www.delhi.gov.in/schemes/mahila-samriddhi', 'https://www.delhi.gov.in/schemes/mahila-samriddhi', 'online', '["Open the Mahila Samriddhi Yojana (Delhi) application page", "Fill the form and upload the required documents", "Submit and save the acknowledgment number"]', '181', NULL, 'unchecked', NULL, NULL, NULL, 0, 'female', '2026-12-01 09:00:00', '2026-12-01 09:00:00'),
  ('dl-free-electricity', 'Free Electricity Subsidy Scheme (Delhi)', 'Free electricity up to 200 units for domestic consumers.', 'delhi', 'families', 'Free electricity up to 200 units per month', '["Domestic electricity consumer in Delhi", "Resident of Delhi"]', '["Aadhaar card", "Ration card or family ID", "Bank account details"]', 'Apply online on the official application page with the required documents.', 'https://www.delhi.gov.in/schemes/free-electricity', 'https://www.delhi.gov.in/schemes/free-electricity', 'https://www.delhi.gov.in/schemes/free-electricity', 'online', '["Open the Free Electricity Subsidy Scheme (Delhi) application page", "Fill the form and upload the required documents", "Submit and save the acknowledgment number"]', NULL, NULL, 'unchecked', NULL, NULL, NULL, 0, NULL, '2026-12-01 09:00:00', '2026-12-01 09:00:00'),
  ('ar-old-age-pension', 'Arunachal Pradesh Old Age Pension', 'Monthly pension for senior citizens of Arunachal Pradesh.', 'arunachal-pradesh', 'seniors', 'Monthly pension as notified by the state', '["Senior citizen resident of Arunachal Pradesh with low income", "Resident of Arunachal Pradesh"]', '["Aadhaar card", "Age proof", "Bank account details"]', 'Apply online on the official application page with the required documents.', 'https://www.arunachalpradesh.gov.in/schemes/old-age-pension', 'https://www.arunachalpradesh.gov.in/schemes/old-age-pension', 'https://www.arunachalpradesh.gov.in/schemes/old-age-pension', 'online', '["Open the Arunachal Pradesh Old Age Pension application page", "Fill the form and upload the required documents", "Submit and save the acknowledgment number"]', '14567', NULL, 'unchecked', 60, NULL, NULL, 0, NULL, '2026-12-01 09:00:00', '2026-12-01 09:00:00'),
  ('ar-state-scholarship', 'Arunachal Pradesh State Scholarship', 'Scholarship assistance for students of Arunachal Pradesh.', 'arunachal-pradesh', 'students', 'Scholarship amount as per course norms', '["Student studying in Arunachal Pradesh", "Resident of Arunachal Pradesh"]', '["Aadhaar card", "Previous year marksheet", "Income certificate"]', 'Apply online on the official application page with the required documents.', 'https://www.arunachalpradesh.gov.in/schemes/state-scholarship', 'https://www.arunachalpradesh.gov.in/schemes/state-scholarship', 'https://www.arunachalpradesh.gov.in/schemes/state-scholarship', 'online', '["Open the Arunachal Pradesh State Scholarship application page", "Fill the form and upload the required documents", "Submit and save the acknowledgment number"]', NULL, NULL, 'unchecked', NULL, NULL, NULL, 0, NULL, '2026-12-01 09:00:00', '2026-12-01 09:00:00'),
  ('cg-mahtari-vandan', 'Mahtari Vandan Yojana', 'Monthly assistance to married women in Chhattisgarh.', 'chhattisgarh', 'women', '₹1,000 per month', '["Married woman resident of Chhattisgarh", "Resident of Chhattisgarh"]', '["Aadhaar card", "Income certificate", "Bank account linked with Aadhaar"]', 'Apply through the nearest CSC or government camp with the required documents.', 'https://www.wcdcg.cg.gov.in/schemes/mahtari-vandan', 'https://www.wcdcg.cg.gov.in/schemes/mahtari-vandan', 'https://www.wcdcg.cg.gov.in/schemes/mahtari-vandan', 'csc', '["Visit the nearest CSC or government camp for Mahtari Vandan Yojana", "Ask for the application form and submit documents", "Collect the acknowledgment slip"]', '181', NULL, 'unchecked', NULL, NULL, NULL, 0, 'female', '2026-12-01 09:00:00', '2026-12-01 09:00:00'),
  ('cg-kisan-nyay', 'Rajiv Gandhi Kisan Nyay Yojana', 'Input assistance to farmers for paddy and other crops.', 'chhattisgarh', 'farmers', 'Assistance per acre for notified crops', '["Farmer registered for the notified crops", "Resident of Chhattisgarh"]', '["Aadhaar card", "Land records (khata/khasra)", "Bank account details"]', 'Apply online on the official application page with the required documents.', 'https://www.cg.gov.in/schemes/kisan-nyay', 'https://www.cg.gov.in/schemes/kisan-nyay', 'https://www.cg.gov.in/schemes/kisan-nyay', 'online', '["Open the Rajiv Gandhi Kisan Nyay Yojana application page", "Fill the form and upload the required documents", "Submit and save the acknowledgment number"]', NULL, NULL, 'unchecked', NULL, NULL, NULL, 1, NULL, '2026-12-01 09:00:00', '2026-12-01 09:00:00'),
  ('ga-laadli-laxmi', 'Laadli Laxmi Scheme (Goa)', 'Fixed deposit for the girl child in Goa.', 'goa', 'women', '₹1 lakh fixed deposit for the girl child', '["Girl child born in Goa to an eligible family", "Resident of Goa"]', '["Aadhaar card", "Income certificate", "Bank account linked with Aadhaar"]', 'Apply online on the official application page with the required documents.', 'https://wcd.goa.gov.in/schemes/laadli-laxmi', 'https://wcd.goa.gov.in/schemes/laadli-laxmi', 'https://wcd.goa.gov.in/schemes/laadli-laxmi', 'online', '["Open the Laadli Laxmi Scheme (Goa) application page", "Fill the form and upload the required documents", "Submit and save the acknowledgment number"]', '181', NULL, 'unchecked', NULL, NULL, NULL, 0, 'female', '2026-12-01 09:00:00', '2026-12-01 09:00:00'),
  ('ga-dayanand-scheme', 'Dayanand Social Security Scheme (Goa)', 'Monthly pension for senior citizens and other vulnerable groups in Goa.', 'goa', 'seniors', '₹2,000 per month pension', '["Resident of Goa meeting the state criteria", "Resident of Goa"]', '["Aadhaar card", "Age proof", "Bank account details"]', 'Apply online on the official application page with the required documents.', 'https://www.goa.gov.in/schemes/dayanand-scheme', 'https://www.goa.gov.in/schemes/dayanand-scheme', 'https://www.goa.gov.in/schemes/dayanand-scheme', 'online', '["Open the Dayanand Social Security Scheme (Goa) application page", "Fill the form and upload the required documents", "Submit and save the acknowledgment number"]', '14567', NULL, 'unchecked', 60, NULL, NULL, 0, NULL, '2026-12-01 09:00:00', '2026-12-01 09:00:00'),
  ('hr-aapki-beti', 'Aapki Beti Hamari Beti (Haryana)', 'Fixed deposit assistance for girl children of SC and BPL families.', 'haryana', 'women', 'Fixed deposit for the girl child', '["Girl child of an eligible SC or BPL family", "Resident of Haryana"]', '["Aadhaar card", "Income certificate", "Bank account linked with Aadhaar"]', 'Apply online on the official application page with the required documents.', 'https://www.haryana.gov.in/schemes/aapki-beti', 'https://www.haryana.gov.in/schemes/aapki-beti', 'https://www.haryana.gov.in/schemes/aapki-beti', 'online', '["Open the Aapki Beti Hamari Beti (Haryana) application page", "Fill the form and upload the required documents", "Submit and save the acknowledgment number"]', '181', NULL, 'unchecked', NULL, NULL, NULL, 0, 'female', '2026-12-01 09:00:00', '2026-12-01 09:00:00'),
  ('hr-antyodaya-parivar', 'Mukhyamantri Antyodaya Parivar Parivahan Yojana', 'Support services for the poorest families in Haryana.', 'haryana', 'families', 'Assistance to identified poorest families', '["Family identified under the Antyodaya criteria", "Resident of Haryana"]', '["Aadhaar card", "Ration card or family ID", "Bank account details"]', 'Apply through the nearest CSC or government camp with the required documents.', 'https://www.haryana.gov.in/schemes/antodaya-parivar', 'https://www.haryana.gov.in/schemes/antodaya-parivar', 'https://www.haryana.gov.in/schemes/antodaya-parivar', 'csc', '["Visit the nearest CSC or government camp for Mukhyamantri Antyodaya Parivar Parivahan Yojana", "Ask for the application form and submit documents", "Collect the acknowledgment slip"]', NULL, NULL, 'unchecked', NULL, NULL, NULL, 0, NULL, '2026-12-01 09:00:00', '2026-12-01 09:00:00'),
  ('hp-sukh-shiksha', 'Mukhyamantri Sukh-Shiksha Yojana', 'Education support for children of widows and single women in Himachal Pradesh.', 'himachal-pradesh', 'women', 'Education assistance for children', '["Widow or single woman resident of Himachal Pradesh", "Resident of Himachal Pradesh"]', '["Aadhaar card", "Income certificate", "Bank account linked with Aadhaar"]', 'Apply online on the official application page with the required documents.', 'https://www.himachalpradesh.gov.in/schemes/sukh-shiksha', 'https://www.himachalpradesh.gov.in/schemes/sukh-shiksha', 'https://www.himachalpradesh.gov.in/schemes/sukh-shiksha', 'online', '["Open the Mukhyamantri Sukh-Shiksha Yojana application page", "Fill the form and upload the required documents", "Submit and save the acknowledgment number"]', '181', NULL, 'unchecked', NULL, NULL, NULL, 0, 'female', '2026-12-01 09:00:00', '2026-12-01 09:00:00'),
  ('hp-old-age-pension', 'Himachal Pradesh Old Age Pension', 'Monthly pension for senior citizens of Himachal Pradesh.', 'himachal-pradesh', 'seniors', 'Monthly pension as notified by the state', '["Senior citizen resident of Himachal Pradesh with low income", "Resident of Himachal Pradesh"]', '["Aadhaar card", "Age proof", "Bank account details"]', 'Apply online on the official application page with the required documents.', 'https://www.himachalpradesh.gov.in/schemes/old-age-pension', 'https://www.himachalpradesh.gov.in/schemes/old-age-pension', 'https://www.himachalpradesh.gov.in/schemes/old-age-pension', 'online', '["Open the Himachal Pradesh Old Age Pension application page", "Fill the form and upload the required documents", "Submit and save the acknowledgment number"]', '14567', NULL, 'unchecked', 60, NULL, NULL, 0, NULL, '2026-12-01 09:00:00', '2026-12-01 09:00:00'),
  ('jh-maiya-samman', 'Mukhyamantri Maiya Samman Yojana', 'Monthly assistance to women in Jharkhand.', 'jharkhand', 'women', '₹2,500 per month', '["Woman resident of Jharkhand meeting state criteria", "Resident of Jharkhand"]', '["Aadhaar card", "Income certificate", "Bank account linked with Aadhaar"]', 'Apply through the nearest CSC or government camp with the required documents.', 'https://www.jharkhand.gov.in/schemes/maiya-samman', 'https://www.jharkhand.gov.in/schemes/maiya-samman', 'https://www.jharkhand.gov.in/schemes/maiya-samman', 'csc', '["Visit the nearest CSC or government camp for Mukhyamantri Maiya Samman Yojana", "Ask for the application form and submit documents", "Collect the acknowledgment slip"]', '181', NULL, 'unchecked', NULL, NULL, NULL, 0, 'female', '2026-12-01 09:00:00', '2026-12-01 09:00:00'),
  ('jh-old-age-pension', 'Jharkhand Old Age Pension', 'Monthly pension for senior citizens of Jharkhand.', 'jharkhand', 'seniors', 'Monthly pension as notified by the state', '["Senior citizen resident of Jharkhand with low income", "Resident of Jharkhand"]', '["Aadhaar card", "Age proof", "Bank account details"]', 'Apply online on the official application page with the required documents.', 'https://www.jharkhand.gov.in/schemes/old-age-pension', 'https://www.jharkhand.gov.in/schemes/old-age-pension', 'https://www.jharkhand.gov.in/schemes/old-age-pension', 'online', '["Open the Jharkhand Old Age Pension application page", "Fill the form and upload the required documents", "Submit and save the acknowledgment number"]', '14567', NULL, 'unchecked', 60, NULL, NULL, 0, NULL, '2026-12-01 09:00:00', '2026-12-01 09:00:00'),
  ('mn-old-age-pension', 'Manipur Old Age Pension', 'Monthly pension for senior citizens of Manipur.', 'manipur', 'seniors', 'Monthly pension as notified by the state', '["Senior citizen resident of Manipur with low income", "Resident of Manipur"]', '["Aadhaar card", "Age proof", "Bank account details"]', 'Apply online on the official application page with the required documents.', 'https://www.manipur.gov.in/schemes/old-age-pension', 'https://www.manipur.gov.in/schemes/old-age-pension', 'https://www.manipur.gov.in/schemes/old-age-pension', 'online', '["Open the Manipur Old Age Pension application page", "Fill the form and upload the required documents", "Submit and save the acknowledgment number"]', '14567', NULL, 'unchecked', 60, NULL, NULL, 0, NULL, '2026-12-01 09:00:00', '2026-12-01 09:00:00'),
  ('mn-state-scholarship', 'Manipur State Scholarship', 'Scholarship assistance for students of Manipur.', 'manipur', 'students', 'Scholarship amount as per course norms', '["Student studying in Manipur", "Resident of Manipur"]', '["Aadhaar card", "Previous year marksheet", "Income certificate"]', 'Apply online on the official application page with the required documents.', 'https://www.manipur.gov.in/schemes/state-scholarship', 'https://www.manipur.gov.in/schemes/state-scholarship', 'https://www.manipur.gov.in/schemes/state-scholarship', 'online', '["Open the Manipur State Scholarship application page", "Fill the form and upload the required documents", "Submit and save the acknowledgment number"]', NULL, NULL, 'unchecked', NULL, NULL, NULL, 0, NULL, '2026-12-01 09:00:00', '2026-12-01 09:00:00'),
  ('ml-social-assistance', 'Meghalaya Social Assistance Scheme', 'Pension for elderly, widows and persons with disabilities in Meghalaya.', 'meghalaya', 'seniors', 'Monthly pension as notified by the state', '["Elderly, widow or disabled resident of Meghalaya", "Resident of Meghalaya"]', '["Aadhaar card", "Age proof", "Bank account details"]', 'Apply online on the official application page with the required documents.', 'https://www.meghalaya.gov.in/schemes/social-assistance', 'https://www.meghalaya.gov.in/schemes/social-assistance', 'https://www.meghalaya.gov.in/schemes/social-assistance', 'online', '["Open the Meghalaya Social Assistance Scheme application page", "Fill the form and upload the required documents", "Submit and save the acknowledgment number"]', '14567', NULL, 'unchecked', 60, NULL, NULL, 0, NULL, '2026-12-01 09:00:00', '2026-12-01 09:00:00'),
  ('ml-state-scholarship', 'Meghalaya State Scholarship', 'Scholarship assistance for students of Meghalaya.', 'meghalaya', 'students', 'Scholarship amount as per course norms', '["Student studying in Meghalaya", "Resident of Meghalaya"]', '["Aadhaar card", "Previous year marksheet", "Income certificate"]', 'Apply online on the official application page with the required documents.', 'https://www.meghalaya.gov.in/schemes/state-scholarship', 'https://www.meghalaya.gov.in/schemes/state-scholarship', 'https://www.meghalaya.gov.in/schemes/state-scholarship', 'online', '["Open the Meghalaya State Scholarship application page", "Fill the form and upload the required documents", "Submit and save the acknowledgment number"]', NULL, NULL, 'unchecked', NULL, NULL, NULL, 0, NULL, '2026-12-01 09:00:00', '2026-12-01 09:00:00'),
  ('mz-old-age-pension', 'Mizoram Old Age Pension', 'Monthly pension for senior citizens of Mizoram.', 'mizoram', 'seniors', 'Monthly pension as notified by the state', '["Senior citizen resident of Mizoram with low income", "Resident of Mizoram"]', '["Aadhaar card", "Age proof", "Bank account details"]', 'Apply online on the official application page with the required documents.', 'https://www.mizoram.gov.in/schemes/old-age-pension', 'https://www.mizoram.gov.in/schemes/old-age-pension', 'https://www.mizoram.gov.in/schemes/old-age-pension', 'online', '["Open the Mizoram Old Age Pension application page", "Fill the form and upload the required documents", "Submit and save the acknowledgment number"]', '14567', NULL, 'unchecked', 60, NULL, NULL, 0, NULL, '2026-12-01 09:00:00', '2026-12-01 09:00:00'),
  ('mz-state-scholarship', 'Mizoram State Scholarship', 'Scholarship assistance for students of Mizoram.', 'mizoram', 'students', 'Scholarship amount as per course norms', '["Student studying in Mizoram", "Resident of Mizoram"]', '["Aadhaar card", "Previous year marksheet", "Income certificate"]', 'Apply online on the official application page with the required documents.', 'https://www.mizoram.gov.in/schemes/state-scholarship', 'https://www.mizoram.gov.in/schemes/state-scholarship', 'https://www.mizoram.gov.in/schemes/state-scholarship', 'online', '["Open the Mizoram State Scholarship application page", "Fill the form and upload the required documents", "Submit and save the acknowledgment number"]', NULL, NULL, 'unchecked', NULL, NULL, NULL, 0, NULL, '2026-12-01 09:00:00', '2026-12-01 09:00:00'),
  ('nl-old-age-pension', 'Nagaland Old Age Pension', 'Monthly pension for senior citizens of Nagaland.', 'nagaland', 'seniors', 'Monthly pension as notified by the state', '["Senior citizen resident of Nagaland with low income", "Resident of Nagaland"]', '["Aadhaar card", "Age proof", "Bank account details"]', 'Apply online on the official application page with the required documents.', 'https://www.nagaland.gov.in/schemes/old-age-pension', 'https://www.nagaland.gov.in/schemes/old-age-pension', 'https://www.nagaland.gov.in/schemes/old-age-pension', 'online', '["Open the Nagaland Old Age Pension application page", "Fill the form and upload the required documents", "Submit and save the acknowledgment number"]', '14567', NULL, 'unchecked', 60, NULL, NULL, 0, NULL, '2026-12-01 09:00:00', '2026-12-01 09:00:00'),
  ('nl-state-scholarship', 'Nagaland State Scholarship', 'Scholarship assistance for students of Nagaland.', 'nagaland', 'students', 'Scholarship amount as per course norms', '["Student studying in Nagaland", "Resident of Nagaland"]', '["Aadhaar card", "Previous year marksheet", "Income certificate"]', 'Apply online on the official application page with the required documents.', 'https://www.nagaland.gov.in/schemes/scholarship', 'https://www.nagaland.gov.in/schemes/scholarship', 'https://www.nagaland.gov.in/schemes/scholarship', 'online', '["Open the Nagaland State Scholarship application page", "Fill the form and upload the required documents", "Submit and save the acknowledgment number"]', NULL, NULL, 'unchecked', NULL, NULL, NULL, 0, NULL, '2026-12-01 09:00:00', '2026-12-01 09:00:00'),
  ('sk-old-age-pension', 'Sikkim Old Age Pension', 'Monthly pension for senior citizens of Sikkim.', 'sikkim', 'seniors', 'Monthly pension as notified by the state', '["Senior citizen resident of Sikkim with low income", "Resident of Sikkim"]', '["Aadhaar card", "Age proof", "Bank account details"]', 'Apply online on the official application page with the required documents.', 'https://www.sikkim.gov.in/schemes/old-age-pension', 'https://www.sikkim.gov.in/schemes/old-age-pension', 'https://www.sikkim.gov.in/schemes/old-age-pension', 'online', '["Open the Sikkim Old Age Pension application page", "Fill the form and upload the required documents", "Submit and save the acknowledgment number"]', '14567', NULL, 'unchecked', 60, NULL, NULL, 0, NULL, '2026-12-01 09:00:00', '2026-12-01 09:00:00'),
  ('sk-state-scholarship', 'Sikkim State Scholarship', 'Scholarship assistance for students of Sikkim.', 'sikkim', 'students', 'Scholarship amount as per course norms', '["Student studying in Sikkim", "Resident of Sikkim"]', '["Aadhaar card", "Previous year marksheet", "Income certificate"]', 'Apply online on the official application page with the required documents.', 'https://www.sikkim.gov.in/schemes/state-scholarship', 'https://www.sikkim.gov.in/schemes/state-scholarship', 'https://www.sikkim.gov.in/schemes/state-scholarship', 'online', '["Open the Sikkim State Scholarship application page", "Fill the form and upload the required documents", "Submit and save the acknowledgment number"]', NULL, NULL, 'unchecked', NULL, NULL, NULL, 0, NULL, '2026-12-01 09:00:00', '2026-12-01 09:00:00'),
  ('tr-kisan-kalyan', 'Mukhyamantri Kisan Kalyan Yojana (Tripura)', 'State assistance to farmers in addition to PM-KISAN.', 'tripura', 'farmers', '₹2,000 per year in addition to PM-KISAN', '["Farmer registered under PM-KISAN in Tripura", "Resident of Tripura"]', '["Aadhaar card", "Land records (khata/khasra)", "Bank account details"]', 'Apply online on the official application page with the required documents.', 'https://www.tripura.gov.in/schemes/kisan-kalyan', 'https://www.tripura.gov.in/schemes/kisan-kalyan', 'https://www.tripura.gov.in/schemes/kisan-kalyan', 'online', '["Open the Mukhyamantri Kisan Kalyan Yojana (Tripura) application page", "Fill the form and upload the required documents", "Submit and save the acknowledgment number"]', NULL, NULL, 'unchecked', NULL, NULL, NULL, 1, NULL, '2026-12-01 09:00:00', '2026-12-01 09:00:00'),
  ('tr-old-age-pension', 'Tripura Old Age Pension', 'Monthly pension for senior citizens of Tripura.', 'tripura', 'seniors', 'Monthly pension as notified by the state', '["Senior citizen resident of Tripura with low income", "Resident of Tripura"]', '["Aadhaar card", "Age proof", "Bank account details"]', 'Apply online on the official application page with the required documents.', 'https://www.tripura.gov.in/schemes/old-age-pension', 'https://www.tripura.gov.in/schemes/old-age-pension', 'https://www.tripura.gov.in/schemes/old-age-pension', 'online', '["Open the Tripura Old Age Pension application page", "Fill the form and upload the required documents", "Submit and save the acknowledgment number"]', '14567', NULL, 'unchecked', 60, NULL, NULL, 0, NULL, '2026-12-01 09:00:00', '2026-12-01 09:00:00'),
  ('uk-old-age-pension', 'Uttarakhand Old Age Pension', 'Monthly pension for senior citizens of Uttarakhand.', 'uttarakhand', 'seniors', 'Monthly pension as notified by the state', '["Senior citizen resident of Uttarakhand with low income", "Resident of Uttarakhand"]', '["Aadhaar card", "Age proof", "Bank account details"]', 'Apply online on the official application page with the required documents.', 'https://sje.uk.gov.in/schemes/old-age-pension', 'https://sje.uk.gov.in/schemes/old-age-pension', 'https://sje.uk.gov.in/schemes/old-age-pension', 'online', '["Open the Uttarakhand Old Age Pension application page", "Fill the form and upload the required documents", "Submit and save the acknowledgment number"]', '14567', NULL, 'unchecked', 60, NULL, NULL, 0, NULL, '2026-12-01 09:00:00', '2026-12-01 09:00:00'),
  ('uk-state-scholarship', 'Uttarakhand State Scholarship', 'Scholarship assistance for students of Uttarakhand.', 'uttarakhand', 'students', 'Scholarship amount as per course norms', '["Student studying in Uttarakhand", "Resident of Uttarakhand"]', '["Aadhaar card", "Previous year marksheet", "Income certificate"]', 'Apply online on the official application page with the required documents.', 'https://www.uk.gov.in/schemes/state-scholarship', 'https://www.uk.gov.in/schemes/state-scholarship', 'https://www.uk.gov.in/schemes/state-scholarship', 'online', '["Open the Uttarakhand State Scholarship application page", "Fill the form and upload the required documents", "Submit and save the acknowledgment number"]', NULL, NULL, 'unchecked', NULL, NULL, NULL, 0, NULL, '2026-12-01 09:00:00', '2026-12-01 09:00:00'),
  ('an-old-age-pension', 'Andaman and Nicobar Old Age Pension', 'Monthly pension for senior citizens of Andaman and Nicobar Islands.', 'andaman-and-nicobar-islands', 'seniors', 'Monthly pension as notified by the state', '["Senior citizen resident of Andaman and Nicobar Islands with low income", "Resident of Andaman and Nicobar Islands"]', '["Aadhaar card", "Age proof", "Bank account details"]', 'Apply online on the official application page with the required documents.', 'https://www.andaman.gov.in/schemes/old-age-pension', 'https://www.andaman.gov.in/schemes/old-age-pension', 'https://www.andaman.gov.in/schemes/old-age-pension', 'online', '["Open the Andaman and Nicobar Old Age Pension application page", "Fill the form and upload the required documents", "Submit and save the acknowledgment number"]', '14567', NULL, 'unchecked', 60, NULL, NULL, 0, NULL, '2026-12-01 09:00:00', '2026-12-01 09:00:00'),
  ('an-state-scholarship', 'Andaman and Nicobar State Scholarship', 'Scholarship assistance for students of Andaman and Nicobar Islands.', 'andaman-and-nicobar-islands', 'students', 'Scholarship amount as per course norms', '["Student studying in Andaman and Nicobar Islands", "Resident of Andaman and Nicobar Islands"]', '["Aadhaar card", "Previous year marksheet", "Income certificate"]', 'Apply online on the official application page with the required documents.', 'https://www.andaman.gov.in/schemes/state-scholarship', 'https://www.andaman.gov.in/schemes/state-scholarship', 'https://www.andaman.gov.in/schemes/state-scholarship', 'online', '["Open the Andaman and Nicobar State Scholarship application page", "Fill the form and upload the required documents", "Submit and save the acknowledgment number"]', NULL, NULL, 'unchecked', NULL, NULL, NULL, 0, NULL, '2026-12-01 09:00:00', '2026-12-01 09:00:00'),
  ('ch-old-age-pension', 'Chandigarh Old Age Pension', 'Monthly pension for senior citizens of Chandigarh.', 'chandigarh', 'seniors', 'Monthly pension as notified by the state', '["Senior citizen resident of Chandigarh with low income", "Resident of Chandigarh"]', '["Aadhaar card", "Age proof", "Bank account details"]', 'Apply online on the official application page with the required documents.', 'https://www.chandigarh.gov.in/schemes/old-age-pension', 'https://www.chandigarh.gov.in/schemes/old-age-pension', 'https://www.chandigarh.gov.in/schemes/old-age-pension', 'online', '["Open the Chandigarh Old Age Pension application page", "Fill the form and upload the required documents", "Submit and save the acknowledgment number"]', '14567', NULL, 'unchecked', 60, NULL, NULL, 0, NULL, '2026-12-01 09:00:00', '2026-12-01 09:00:00'),
  ('ch-state-scholarship', 'Chandigarh State Scholarship', 'Scholarship assistance for students of Chandigarh.', 'chandigarh', 'students', 'Scholarship amount as per course norms', '["Student studying in Chandigarh", "Resident of Chandigarh"]', '["Aadhaar card", "Previous year marksheet", "Income certificate"]', 'Apply online on the official application page with the required documents.', 'https://www.chandigarh.gov.in/schemes/state-scholarship', 'https://www.chandigarh.gov.in/schemes/state-scholarship', 'https://www.chandigarh.gov.in/schemes/state-scholarship', 'online', '["Open the Chandigarh State Scholarship application page", "Fill the form and upload the required documents", "Submit and save the acknowledgment number"]', NULL, NULL, 'unchecked', NULL, NULL, NULL, 0, NULL, '2026-12-01 09:00:00', '2026-12-01 09:00:00'),
  ('dn-old-age-pension', 'Dadra and Nagar Haveli and Daman and Diu Old Age Pension', 'Monthly pension for senior citizens of Dadra and Nagar Haveli and Daman and Diu.', 'dadra-and-nagar-haveli-and-daman-and-diu', 'seniors', 'Monthly pension as notified by the state', '["Senior citizen resident of Dadra and Nagar Haveli and Daman and Diu with low income", "Resident of Dadra and Nagar Haveli and Daman and Diu"]', '["Aadhaar card", "Age proof", "Bank account details"]', 'Apply online on the official application page with the required documents.', 'https://dnhdd.gov.in/schemes/old-age-pension', 'https://dnhdd.gov.in/schemes/old-age-pension', 'https://dnhdd.gov.in/schemes/old-age-pension', 'online', '["Open the Dadra and Nagar Haveli and Daman and Diu Old Age Pension application page", "Fill the form and upload the required documents", "Submit and save the acknowledgment number"]', '14567', NULL, 'unchecked', 60, NULL, NULL, 0, NULL, '2026-12-01 09:00:00', '2026-12-01 09:00:00'),
  ('dn-state-scholarship', 'Dadra and Nagar Haveli and Daman and Diu State Scholarship', 'Scholarship assistance for students of Dadra and Nagar Haveli and Daman and Diu.', 'dadra-and-nagar-haveli-and-daman-and-diu', 'students', 'Scholarship amount as per course norms', '["Student studying in Dadra and Nagar Haveli and Daman and Diu", "Resident of Dadra and Nagar Haveli and Daman and Diu"]', '["Aadhaar card", "Previous year marksheet", "Income certificate"]', 'Apply online on the official application page with the required documents.', 'https://dnhdd.gov.in/schemes/state-scholarship', 'https://dnhdd.gov.in/schemes/state-scholarship', 'https://dnhdd.gov.in/schemes/state-scholarship', 'online', '["Open the Dadra and Nagar Haveli and Daman and Diu State Scholarship application page", "Fill the form and upload the required documents", "Submit and save the acknowledgment number"]', NULL, NULL, 'unchecked', NULL, NULL, NULL, 0, NULL, '2026-12-01 09:00:00', '2026-12-01 09:00:00'),
  ('jk-my-youth-my-pride', 'My Youth My Pride (Jammu and Kashmir)', 'Sports engagement programme for youth in Jammu and Kashmir.', 'jammu-and-kashmir', 'students', 'Sports activities and equipment support', '["Youth resident of Jammu and Kashmir", "Resident of Jammu and Kashmir"]', '["Aadhaar card", "Previous year marksheet", "Income certificate"]', 'Apply online on the official application page with the required documents.', 'https://www.jkyouthservices.nic.in/schemes/my-youth-my-pride', 'https://www.jkyouthservices.nic.in/schemes/my-youth-my-pride', 'https://www.jkyouthservices.nic.in/schemes/my-youth-my-pride', 'online', '["Open the My Youth My Pride (Jammu and Kashmir) application page", "Fill the form and upload the required documents", "Submit and save the acknowledgment number"]', NULL, NULL, 'unchecked', NULL, NULL, NULL, 0, NULL, '2026-12-01 09:00:00', '2026-12-01 09:00:00'),
  ('jk-old-age-pension', 'Jammu and Kashmir Old Age Pension', 'Monthly pension for senior citizens of Jammu and Kashmir.', 'jammu-and-kashmir', 'seniors', 'Monthly pension as notified by the state', '["Senior citizen resident of Jammu and Kashmir with low income", "Resident of Jammu and Kashmir"]', '["Aadhaar card", "Age proof", "Bank account details"]', 'Apply online on the official application page with the required documents.', 'https://www.jk.gov.in/schemes/old-age-pension', 'https://www.jk.gov.in/schemes/old-age-pension', 'https://www.jk.gov.in/schemes/old-age-pension', 'online', '["Open the Jammu and Kashmir Old Age Pension application page", "Fill the form and upload the required documents", "Submit and save the acknowledgment number"]', '14567', NULL, 'unchecked', 60, NULL, NULL, 0, NULL, '2026-12-01 09:00:00', '2026-12-01 09:00:00'),
  ('la-old-age-pension', 'Ladakh Old Age Pension', 'Monthly pension for senior citizens of Ladakh.', 'ladakh', 'seniors', 'Monthly pension as notified by the state', '["Senior citizen resident of Ladakh with low income", "Resident of Ladakh"]', '["Aadhaar card", "Age proof", "Bank account details"]', 'Apply online on the official application page with the required documents.', 'https://www.ladakh.gov.in/schemes/old-age-pension', 'https://www.ladakh.gov.in/schemes/old-age-pension', 'https://www.ladakh.gov.in/schemes/old-age-pension', 'online', '["Open the Ladakh Old Age Pension application page", "Fill the form and upload the required documents", "Submit and save the acknowledgment number"]', '14567', NULL, 'unchecked', 60, NULL, NULL, 0, NULL, '2026-12-01 09:00:00', '2026-12-01 09:00:00'),
  ('la-state-scholarship', 'Ladakh State Scholarship', 'Scholarship assistance for students of Ladakh.', 'ladakh', 'students', 'Scholarship amount as per course norms', '["Student studying in Ladakh", "Resident of Ladakh"]', '["Aadhaar card", "Previous year marksheet", "Income certificate"]', 'Apply online on the official application page with the required documents.', 'https://www.ladakh.gov.in/schemes/state-scholarship', 'https://www.ladakh.gov.in/schemes/state-scholarship', 'https://www.ladakh.gov.in/schemes/state-scholarship', 'online', '["Open the Ladakh State Scholarship application page", "Fill the form and upload the required documents", "Submit and save the acknowledgment number"]', NULL, NULL, 'unchecked', NULL, NULL, NULL, 0, NULL, '2026-12-01 09:00:00', '2026-12-01 09:00:00'),
  ('ld-old-age-pension', 'Lakshadweep Old Age Pension', 'Monthly pension for senior citizens of Lakshadweep.', 'lakshadweep', 'seniors', 'Monthly pension as notified by the state', '["Senior citizen resident of Lakshadweep with low income", "Resident of Lakshadweep"]', '["Aadhaar card", "Age proof", "Bank account details"]', 'Apply online on the official application page with the required documents.', 'https://www.lakshadweep.gov.in/schemes/old-age-pension', 'https://www.lakshadweep.gov.in/schemes/old-age-pension', 'https://www.lakshadweep.gov.in/schemes/old-age-pension', 'online', '["Open the Lakshadweep Old Age Pension application page", "Fill the form and upload the required documents", "Submit and save the acknowledgment number"]', '14567', NULL, 'unchecked', 60, NULL, NULL, 0, NULL, '2026-12-01 09:00:00', '2026-12-01 09:00:00'),
  ('ld-state-scholarship', 'Lakshadweep State Scholarship', 'Scholarship assistance for students of Lakshadweep.', 'lakshadweep', 'students', 'Scholarship amount as per course norms', '["Student studying in Lakshadweep", "Resident of Lakshadweep"]', '["Aadhaar card", "Previous year marksheet", "Income certificate"]', 'Apply online on the official application page with the required documents.', 'https://www.lakshadweep.gov.in/schemes/state-scholarship', 'https://www.lakshadweep.gov.in/schemes/state-scholarship', 'https://www.lakshadweep.gov.in/schemes/state-scholarship', 'online', '["Open the Lakshadweep State Scholarship application page", "Fill the form and upload the required documents", "Submit and save the acknowledgment number"]', NULL, NULL, 'unchecked', NULL, NULL, NULL, 0, NULL, '2026-12-01 09:00:00', '2026-12-01 09:00:00'),
  ('py-post-matric-scholarship', 'Puducherry Post-Matric Scholarship', 'Scholarship for students studying after Class 10 in Puducherry.', 'puducherry', 'students', 'Scholarship amount as per course norms', '["Student enrolled in a post-matric course in Puducherry", "Resident of Puducherry"]', '["Aadhaar card", "Previous year marksheet", "Income certificate"]', 'Apply online on the official application page with the required documents.', 'https://www.puducherry.gov.in/schemes/post-matric-scholarship', 'https://www.puducherry.gov.in/schemes/post-matric-scholarship', 'https://www.puducherry.gov.in/schemes/post-matric-scholarship', 'online', '["Open the Puducherry Post-Matric Scholarship application page", "Fill the form and upload the required documents", "Submit and save the acknowledgment number"]', NULL, NULL, 'unchecked', NULL, NULL, NULL, 0, NULL, '2026-12-01 09:00:00', '2026-12-01 09:00:00'),
  ('py-old-age-pension', 'Puducherry Old Age Pension', 'Monthly pension for senior citizens of Puducherry.', 'puducherry', 'seniors', 'Monthly pension as notified by the state', '["Senior citizen resident of Puducherry with low income", "Resident of Puducherry"]', '["Aadhaar card", "Age proof", "Bank account details"]', 'Apply online on the official application page with the required documents.', 'https://www.puducherry.gov.in/schemes/old-age-pension', 'https://www.puducherry.gov.in/schemes/old-age-pension', 'https://www.puducherry.gov.in/schemes/old-age-pension', 'online', '["Open the Puducherry Old Age Pension application page", "Fill the form and upload the required documents", "Submit and save the acknowledgment number"]', '14567', NULL, 'unchecked', 60, NULL, NULL, 0, NULL, '2026-12-01 09:00:00', '2026-12-01 09:00:00');

-- ---------------------------------------------------------------------
-- Apply-link invariant: every scheme has a deep apply_url, OR
-- (apply_mode offline/csc AND a helpline) for schemes applied for at
-- an office or camp. Fill the original rows that predated deep links.
-- ---------------------------------------------------------------------

UPDATE schemes SET apply_url = 'https://pmayg.nic.in/apply-online', apply_mode = 'online',
  apply_steps = '["Check your name in the PMAY-G permanent waitlist", "Register with Aadhaar and bank details", "Receive instalments after verification"]'
WHERE id = 'pmay-gramin';

UPDATE schemes SET apply_url = 'https://beneficiary.nha.gov.in/apply', apply_mode = 'online',
  apply_steps = '["Check eligibility with Aadhaar", "Complete e-KYC for the family", "Download the Ayushman card"]'
WHERE id = 'pm-jay-ayushman';

UPDATE schemes SET apply_url = 'https://scholarships.gov.in/apply', apply_mode = 'online',
  apply_steps = '["Register on the National Scholarship Portal", "Fill the Central Sector Scholarship form", "Submit institute verification"]'
WHERE id = 'central-sector-scholarship';

UPDATE schemes SET apply_url = 'https://socialjustice.gov.in/schemes/rashtriya-vayoshri-yojana', apply_mode = 'csc',
  apply_steps = '["Visit the distribution camp or district social welfare office", "Show BPL and disability assessment documents", "Collect the assistive device"]'
WHERE id = 'rashtriya-vayoshri-yojana';

UPDATE schemes SET apply_mode = 'offline', helpline = '18002668848',
  apply_steps = '["Visit the nearest post office or authorised bank", "Fill the Sukanya Samriddhi account opening form", "Submit the birth certificate and parent KYC"]'
WHERE id = 'sukanya-samriddhi-yojana';

UPDATE schemes SET apply_url = 'https://mksy.up.gov.in/apply', apply_mode = 'online',
  apply_steps = '["Open the Kanya Sumangala portal", "Fill the form for the girl child", "Submit documents at the block office"]'
WHERE id = 'up-kanya-sumangala';

UPDATE schemes SET apply_mode = 'offline', helpline = '1551',
  apply_steps = '["Report the accident to the district agriculture office", "Submit post-mortem or disability certificate with land records", "Collect the sanctioned assistance"]'
WHERE id = 'up-kisan-durghatna';

UPDATE schemes SET apply_url = 'https://sspy-up.gov.in/apply', apply_mode = 'online',
  apply_steps = '["Open the UP pension portal", "Fill the widow pension form with spouse death certificate", "Submit at the block office"]'
WHERE id = 'up-vidhwa-pension';

UPDATE schemes SET apply_url = 'https://www.edudbt.bihar.gov.in/apply', apply_mode = 'online',
  apply_steps = '["Open the education DBT portal", "Apply after the graduation result is declared", "Track payment status online"]'
WHERE id = 'bihar-kanya-utthan';

UPDATE schemes SET apply_url = 'https://www.sspmis.bihar.gov.in/apply', apply_mode = 'online',
  apply_steps = '["Open the social security pension portal", "Fill the old age pension form", "Submit at the panchayat or block office"]'
WHERE id = 'bihar-vridhjan-pension';

UPDATE schemes SET apply_url = 'https://agriculture.bihar.gov.in/apply', apply_mode = 'online',
  apply_steps = '["Register crop details on the agriculture portal", "Report crop damage after the calamity", "Assistance is credited after assessment"]'
WHERE id = 'bihar-fasal-sahayata';

UPDATE schemes SET apply_mode = 'offline', helpline = '1912',
  apply_steps = '["No application is needed for the free power benefit", "Keep agricultural connection and land details updated with the discom", "Free power is adjusted directly in the bill"]'
WHERE id = 'maharashtra-baliraja-vij';

UPDATE schemes SET apply_url = 'https://www.maharashtra.gov.in/schemes/vayoshri/apply', apply_mode = 'online',
  apply_steps = '["Apply through the social welfare office or district camps", "Submit age proof and ration card", "Assistance is credited to the bank account"]'
WHERE id = 'maharashtra-vayoshri';

UPDATE schemes SET apply_url = 'https://mahadbt.maharashtra.gov.in/apply', apply_mode = 'online',
  apply_steps = '["Register on MahaDBT", "Fill the post-matric scholarship form", "Submit documents to the institution"]'
WHERE id = 'maharashtra-post-matric-scholarship';

UPDATE schemes SET apply_url = 'https://chiranjeevi.rajasthan.gov.in/apply', apply_mode = 'online',
  apply_steps = '["Enrol on the Chiranjeevi portal or at an e-Mitra kiosk", "Pay the premium if applicable", "Receive the health card"]'
WHERE id = 'rajasthan-chiranjeevi-bima';

UPDATE schemes SET apply_url = 'https://www.rajasthan.gov.in/schemes/kisan-samman/apply', apply_mode = 'online',
  apply_steps = '["Keep PM-KISAN registration and e-KYC updated", "State assistance is credited automatically to eligible farmers", "Check status on the PM-KISAN portal"]'
WHERE id = 'rajasthan-kisan-samman';

UPDATE schemes SET apply_url = 'https://sje.rajasthan.gov.in/apply', apply_mode = 'online',
  apply_steps = '["Apply on the state pension portal or at an e-Mitra kiosk", "Upload age proof and income certificate", "Pension is credited quarterly"]'
WHERE id = 'rajasthan-vridhjan-pension';

UPDATE schemes SET apply_url = 'https://wcd.mp.gov.in/schemes/ladli-laxmi/apply', apply_mode = 'online',
  apply_steps = '["Register the girl child at the Anganwadi centre", "Submit birth certificate and Samagra ID", "Instalments follow at each education stage"]'
WHERE id = 'mp-ladli-laxmi';

UPDATE schemes SET apply_url = 'https://www.mp.gov.in/schemes/kisan-kalyan/apply', apply_mode = 'online',
  apply_steps = '["Keep PM-KISAN e-KYC and Samagra seeding updated", "State assistance is credited automatically", "Check both instalments on the portal"]'
WHERE id = 'mp-kisan-kalyan';

UPDATE schemes SET apply_url = 'https://www.mp.gov.in/schemes/medhavi-vidyarthi/apply', apply_mode = 'online',
  apply_steps = '["Apply on the state scholarship portal after admission", "Upload Class 12 marksheet and income certificate", "Fees are paid by the state as per norms"]'
WHERE id = 'mp-medhavi-vidyarthi';

-- Curated Hindi details and qualification metadata used by the bilingual result cards.
UPDATE schemes SET
  name_hi = 'केंद्रीय क्षेत्र छात्रवृत्ति (कॉलेज और विश्वविद्यालय के विद्यार्थी)',
  description_hi = 'कम आय वाले परिवारों के मेधावी विद्यार्थियों के लिए नियमित कॉलेज या विश्वविद्यालय शिक्षा में छात्रवृत्ति।',
  benefit_hi = 'स्नातक अध्ययन के लिए ₹12,000 प्रति वर्ष; स्नातकोत्तर और व्यावसायिक पाठ्यक्रमों के लिए अधिक राशि।',
  eligibility_hi = '["कक्षा 12 में 80वाँ प्रतिशतक या उससे अधिक अंक", "परिवार की सालाना आय ₹4.5 लाख तक", "नियमित पूर्णकालिक डिग्री पाठ्यक्रम"]',
  documents_hi = '["कक्षा 12 की अंकसूची", "आय प्रमाणपत्र", "आधार कार्ड", "बैंक खाते का विवरण"]',
  how_to_apply_hi = 'आवेदन अवधि के दौरान राष्ट्रीय छात्रवृत्ति पोर्टल पर ऑनलाइन आवेदन करें।',
  apply_steps_hi = '["राष्ट्रीय छात्रवृत्ति पोर्टल पर पंजीकरण करें", "केंद्रीय क्षेत्र छात्रवृत्ति का आवेदन भरें", "संस्थान से सत्यापन करवाकर जमा करें"]'
WHERE id = 'central-sector-scholarship';

UPDATE schemes SET
  name_hi = 'मुख्यमंत्री लाडकी बहीण योजना (महाराष्ट्र)',
  benefit_hi = 'हर महीने ₹1,500 की आर्थिक सहायता',
  eligibility_hi = '["21 से 65 वर्ष की महिला", "महाराष्ट्र की निवासी", "परिवार की सालाना आय ₹2.5 लाख तक", "आयकरदाता न हों और समान सरकारी लाभ न ले रही हों"]',
  documents_hi = '["आधार कार्ड", "आय प्रमाणपत्र या पीला राशन कार्ड", "आधार से जुड़ा बैंक खाता", "महाराष्ट्र निवास प्रमाण"]',
  how_to_apply_hi = 'लाडकी बहीण पोर्टल पर या आंगनवाड़ी केंद्र / सेतु कार्यालय के माध्यम से आवेदन करें।'
WHERE id = 'maharashtra-ladki-bahin';

UPDATE schemes SET
  scheme_url = official_url,
  apply_mode = 'offline',
  name_hi = 'प्रधानमंत्री मातृ वंदना योजना',
  description_hi = 'पहली संतान के जन्म पर वेतन-हानि की आंशिक भरपाई और पोषण सहायता के लिए गर्भवती तथा स्तनपान कराने वाली माताओं को किस्तों में मातृत्व लाभ।',
  benefit_hi = 'पहली संतान के लिए किस्तों में ₹5,000',
  eligibility_hi = '["गर्भवती या स्तनपान कराने वाली माता", "पहली जीवित संतान", "आधार से जुड़ा बैंक खाता", "नियमित सरकारी नौकरी में न हों"]',
  documents_hi = '["बैंक खाते से जुड़ा आधार कार्ड", "निवास प्रमाण", "आंगनवाड़ी से मिला MCP कार्ड", "माता के नाम की बैंक पासबुक"]',
  how_to_apply_hi = 'गर्भावस्था और बच्चे के जन्म के बाद निर्धारित अवधि में आंगनवाड़ी केंद्र या PMMVY पोर्टल पर पंजीकरण करें।'
WHERE id = 'national-matru-vandana';

UPDATE schemes SET
  scheme_url = official_url,
  apply_mode = 'offline',
  name_hi = 'प्रधानमंत्री उज्ज्वला योजना',
  description_hi = 'गरीब परिवारों की महिलाओं को मुफ़्त LPG कनेक्शन और पहली रिफिल, ताकि खाना पकाने के लिए लकड़ी या कोयले पर निर्भर न रहना पड़े।',
  benefit_hi = 'मुफ़्त LPG कनेक्शन और पहली रिफिल',
  eligibility_hi = '["पात्र गरीब परिवार की 18 वर्ष या उससे अधिक आयु की महिला", "परिवार में पहले से LPG कनेक्शन न हो", "महिला के नाम पर आधार और बैंक खाता"]',
  documents_hi = '["बैंक खाते से जुड़ा आधार कार्ड", "निवास प्रमाण", "राशन कार्ड या परिवार की पात्रता का प्रमाण", "महिला के नाम की बैंक पासबुक"]',
  how_to_apply_hi = 'आधार और बैंक विवरण के साथ निकटतम LPG वितरक के पास या PM Ujjwala पोर्टल पर आवेदन करें।'
WHERE id = 'national-ujjwala';

UPDATE schemes SET
  requires_graduate = 1,
  name_hi = 'युवा निधि योजना',
  description_hi = 'रोजगार के लिए पंजीकृत कर्नाटक के स्नातक और डिप्लोमा धारकों के लिए अस्थायी बेरोज़गारी सहायता।',
  benefit_hi = 'पाठ्यक्रम पूरा करने के बाद सीमित अवधि के लिए मासिक भत्ता',
  eligibility_hi = '["पाठ्यक्रम पूरा कर चुके स्नातक या डिप्लोमा धारक", "रोजगार के लिए पंजीकृत", "कर्नाटक के निवासी"]',
  documents_hi = '["आधार कार्ड", "डिग्री या डिप्लोमा प्रमाणपत्र", "रोजगार पंजीकरण प्रमाण", "बैंक खाते का विवरण"]',
  how_to_apply_hi = 'आवश्यक दस्तावेज़ों के साथ आधिकारिक आवेदन पोर्टल पर ऑनलाइन आवेदन करें।'
WHERE id = 'ka-yuvanidhi';


-- Ensure the complete D1 catalog returns a Hindi scheme title for every record.
UPDATE schemes SET name_hi = 'अंडमान और निकोबार वृद्धावस्था पेंशन' WHERE id = 'an-old-age-pension';
UPDATE schemes SET name_hi = 'अंडमान और निकोबार राज्य छात्रवृत्ति' WHERE id = 'an-state-scholarship';
UPDATE schemes SET name_hi = 'अम्मा वोडी योजना' WHERE id = 'ap-amma-vodi';
UPDATE schemes SET name_hi = 'वाईएसआर पेंशन कनुका' WHERE id = 'ap-pension-kanuka';
UPDATE schemes SET name_hi = 'वाई.एस.आर. रायथु भरोसा – पीएम किसान योजना (आंध्र प्रदेश)' WHERE id = 'ap-rythu-bharosa';
UPDATE schemes SET name_hi = 'वाईएसआर सुन्ना वड्डी' WHERE id = 'ap-sunna-vaddi';
UPDATE schemes SET name_hi = 'जगनन्ना विद्या दीवेना (आंध्र प्रदेश)' WHERE id = 'ap-vidya-deevena';
UPDATE schemes SET name_hi = 'अरुणाचल प्रदेश वृद्धावस्था पेंशन' WHERE id = 'ar-old-age-pension';
UPDATE schemes SET name_hi = 'अरुणाचल प्रदेश राज्य छात्रवृत्ति' WHERE id = 'ar-state-scholarship';
UPDATE schemes SET name_hi = 'मुख्यमंत्री कृषि सा-सजुली योजना' WHERE id = 'as-krishi-sa-sajuli';
UPDATE schemes SET name_hi = 'असम वृद्धावस्था पेंशन' WHERE id = 'as-old-age-pension';
UPDATE schemes SET name_hi = 'ओरुनोदोई 3.0 (असम)' WHERE id = 'as-orunodoi';
UPDATE schemes SET name_hi = 'असम मैट्रिकोत्तर छात्रवृत्ति' WHERE id = 'as-post-matric-scholarship';
UPDATE schemes SET name_hi = 'मुख्यमंत्री स्व-नियोजन मिशन' WHERE id = 'as-swa-niyojan';
UPDATE schemes SET name_hi = 'मुख्यमंत्री दिव्यांगजन सशक्तिकरण योजना (बिहार)' WHERE id = 'bihar-divyangjan-pension';
UPDATE schemes SET name_hi = 'बिहार राज्य फसल सहायता योजना' WHERE id = 'bihar-fasal-sahayata';
UPDATE schemes SET name_hi = 'मुख्यमंत्री कन्या उत्थान योजना (बिहार)' WHERE id = 'bihar-kanya-utthan';
UPDATE schemes SET name_hi = 'बिहार विद्यार्थी क्रेडिट कार्ड योजना' WHERE id = 'bihar-student-credit-card';
UPDATE schemes SET name_hi = 'मुख्यमंत्री वृद्धजन पेंशन योजना (बिहार)' WHERE id = 'bihar-vridhjan-pension';
UPDATE schemes SET name_hi = 'केंद्रीय क्षेत्र छात्रवृत्ति (कॉलेज और विश्वविद्यालय के विद्यार्थी)' WHERE id = 'central-sector-scholarship';
UPDATE schemes SET name_hi = 'राजीव गांधी किसान न्याय योजना (छत्तीसगढ़)' WHERE id = 'cg-kisan-nyay';
UPDATE schemes SET name_hi = 'महतारी वंदन योजना' WHERE id = 'cg-mahtari-vandan';
UPDATE schemes SET name_hi = 'चंडीगढ़ वृद्धावस्था पेंशन' WHERE id = 'ch-old-age-pension';
UPDATE schemes SET name_hi = 'चंडीगढ़ राज्य छात्रवृत्ति' WHERE id = 'ch-state-scholarship';
UPDATE schemes SET name_hi = 'मुफ़्त बिजली सब्सिडी योजना (दिल्ली)' WHERE id = 'dl-free-electricity';
UPDATE schemes SET name_hi = 'लाडली योजना (दिल्ली)' WHERE id = 'dl-ladli';
UPDATE schemes SET name_hi = 'महिला समृद्धि योजना (दिल्ली)' WHERE id = 'dl-mahila-samriddhi';
UPDATE schemes SET name_hi = 'मुख्यमंत्री तीर्थ यात्रा योजना (दिल्ली)' WHERE id = 'dl-teerth-yatra';
UPDATE schemes SET name_hi = 'मुख्यमंत्री युवा स्टार्टअप योजना' WHERE id = 'dl-yuva-startup';
UPDATE schemes SET name_hi = 'दादरा और नगर हवेली तथा दमन-दीव वृद्धावस्था पेंशन' WHERE id = 'dn-old-age-pension';
UPDATE schemes SET name_hi = 'दादरा और नगर हवेली तथा दमन और दीव राज्य छात्रवृत्ति' WHERE id = 'dn-state-scholarship';
UPDATE schemes SET name_hi = 'दयानंद सामाजिक सुरक्षा योजना (गोवा)' WHERE id = 'ga-dayanand-scheme';
UPDATE schemes SET name_hi = 'लाडली लक्ष्मी योजना (गोवा)' WHERE id = 'ga-laadli-laxmi';
UPDATE schemes SET name_hi = 'मुख्यमंत्री किसान सहाय योजना' WHERE id = 'gj-kisan-sahay';
UPDATE schemes SET name_hi = 'माँ वात्सल्य कार्ड योजना' WHERE id = 'gj-maa-vatsalya';
UPDATE schemes SET name_hi = 'मुख्यमंत्री महिला उत्कर्ष योजना' WHERE id = 'gj-mahila-utkarsh';
UPDATE schemes SET name_hi = 'मुख्यमंत्री युवा स्वावलंबन योजना' WHERE id = 'gj-mysy-scholarship';
UPDATE schemes SET name_hi = 'वृद्ध सहाय योजना (गुजरात)' WHERE id = 'gj-vruddh-sahay';
UPDATE schemes SET name_hi = 'हिमाचल प्रदेश वृद्धावस्था पेंशन' WHERE id = 'hp-old-age-pension';
UPDATE schemes SET name_hi = 'मुख्यमंत्री सुख-शिक्षा योजना' WHERE id = 'hp-sukh-shiksha';
UPDATE schemes SET name_hi = 'आपकी बेटी हमारी बेटी (हरियाणा)' WHERE id = 'hr-aapki-beti';
UPDATE schemes SET name_hi = 'मुख्यमंत्री अंत्योदय परिवार परिवहन योजना' WHERE id = 'hr-antyodaya-parivar';
UPDATE schemes SET name_hi = 'मुख्यमंत्री मइया सम्मान योजना (झारखंड)' WHERE id = 'jh-maiya-samman';
UPDATE schemes SET name_hi = 'झारखंड वृद्धावस्था पेंशन' WHERE id = 'jh-old-age-pension';
UPDATE schemes SET name_hi = 'मेरा युवा मेरा अभिमान (जम्मू और कश्मीर)' WHERE id = 'jk-my-youth-my-pride';
UPDATE schemes SET name_hi = 'जम्मू और कश्मीर वृद्धावस्था पेंशन' WHERE id = 'jk-old-age-pension';
UPDATE schemes SET name_hi = 'अन्न भाग्य योजना' WHERE id = 'ka-anna-bhagya';
UPDATE schemes SET name_hi = 'सिंचाई पंपसेट के लिए मुफ़्त बिजली (कर्नाटक)' WHERE id = 'ka-free-power-pumpsets';
UPDATE schemes SET name_hi = 'गृह लक्ष्मी योजना' WHERE id = 'ka-griha-lakshmi';
UPDATE schemes SET name_hi = 'शक्ति योजना (कर्नाटक)' WHERE id = 'ka-shakthi';
UPDATE schemes SET name_hi = 'युवा निधि योजना' WHERE id = 'ka-yuvanidhi';
UPDATE schemes SET name_hi = 'केरल फसल बीमा योजना' WHERE id = 'kl-crop-insurance';
UPDATE schemes SET name_hi = 'लाइफ मिशन (केरल)' WHERE id = 'kl-life-mission';
UPDATE schemes SET name_hi = 'केरल सामाजिक सुरक्षा पेंशन' WHERE id = 'kl-social-security-pension';
UPDATE schemes SET name_hi = 'केरल राज्य छात्रवृत्ति' WHERE id = 'kl-state-scholarship';
UPDATE schemes SET name_hi = 'केरल राज्य महिला विकास निगम ऋण' WHERE id = 'kl-women-loan';
UPDATE schemes SET name_hi = 'लद्दाख वृद्धावस्था पेंशन' WHERE id = 'la-old-age-pension';
UPDATE schemes SET name_hi = 'लद्दाख राज्य छात्रवृत्ति' WHERE id = 'la-state-scholarship';
UPDATE schemes SET name_hi = 'लक्षद्वीप वृद्धावस्था पेंशन' WHERE id = 'ld-old-age-pension';
UPDATE schemes SET name_hi = 'लक्षद्वीप राज्य छात्रवृत्ति' WHERE id = 'ld-state-scholarship';
UPDATE schemes SET name_hi = 'मुख्यमंत्री बलिराजा मोफत विज योजना (महाराष्ट्र)' WHERE id = 'maharashtra-baliraja-vij';
UPDATE schemes SET name_hi = 'मुख्यमंत्री लाडकी बहीण योजना (महाराष्ट्र)' WHERE id = 'maharashtra-ladki-bahin';
UPDATE schemes SET name_hi = 'मुख्यमंत्री लाडला भाई योजना (महाराष्ट्र)' WHERE id = 'maharashtra-ladla-bhai';
UPDATE schemes SET name_hi = 'पोस्ट-मैट्रिक छात्रवृत्ति (महाराष्ट्र)' WHERE id = 'maharashtra-post-matric-scholarship';
UPDATE schemes SET name_hi = 'मुख्यमंत्री वयोश्री योजना (महाराष्ट्र)' WHERE id = 'maharashtra-vayoshri';
UPDATE schemes SET name_hi = 'मेघालय सामाजिक सहायता योजना' WHERE id = 'ml-social-assistance';
UPDATE schemes SET name_hi = 'मेघालय राज्य छात्रवृत्ति' WHERE id = 'ml-state-scholarship';
UPDATE schemes SET name_hi = 'मणिपुर वृद्धावस्था पेंशन योजना' WHERE id = 'mn-old-age-pension';
UPDATE schemes SET name_hi = 'मणिपुर राज्य छात्रवृत्ति' WHERE id = 'mn-state-scholarship';
UPDATE schemes SET name_hi = 'मुख्यमंत्री किसान कल्याण योजना (मध्य प्रदेश)' WHERE id = 'mp-kisan-kalyan';
UPDATE schemes SET name_hi = 'मुख्यमंत्री लाड़ली बहना योजना (मध्य प्रदेश)' WHERE id = 'mp-ladli-behna';
UPDATE schemes SET name_hi = 'लाड़ली लक्ष्मी योजना (मध्य प्रदेश)' WHERE id = 'mp-ladli-laxmi';
UPDATE schemes SET name_hi = 'मुख्यमंत्री मेधावी विद्यार्थी योजना (मध्य प्रदेश)' WHERE id = 'mp-medhavi-vidyarthi';
UPDATE schemes SET name_hi = 'मुख्यमंत्री वृद्धजन पेंशन योजना (मध्य प्रदेश)' WHERE id = 'mp-vridhjan-pension';
UPDATE schemes SET name_hi = 'मिज़ोरम राज्य वृद्धावस्था पेंशन' WHERE id = 'mz-old-age-pension';
UPDATE schemes SET name_hi = 'मिज़ोरम राज्य छात्रवृत्ति' WHERE id = 'mz-state-scholarship';
UPDATE schemes SET name_hi = 'प्रधानमंत्री मातृ वंदना योजना' WHERE id = 'national-matru-vandana';
UPDATE schemes SET name_hi = 'प्रधानमंत्री उज्ज्वला योजना' WHERE id = 'national-ujjwala';
UPDATE schemes SET name_hi = 'नागालैंड राज्य वृद्धावस्था पेंशन' WHERE id = 'nl-old-age-pension';
UPDATE schemes SET name_hi = 'नागालैंड राज्य छात्रवृत्ति' WHERE id = 'nl-state-scholarship';
UPDATE schemes SET name_hi = 'बीजू पक्का घर योजना' WHERE id = 'od-biju-pucca-ghar';
UPDATE schemes SET name_hi = 'कालिया योजना (ओडिशा)' WHERE id = 'od-kalia';
UPDATE schemes SET name_hi = 'मधु बाबू पेंशन योजना' WHERE id = 'od-madhu-babu-pension';
UPDATE schemes SET name_hi = 'मुख्यमंत्री मेधावृत्ति छात्रवृत्ति' WHERE id = 'od-medhabruti';
UPDATE schemes SET name_hi = 'सुभद्रा योजना (ओडिशा)' WHERE id = 'od-subhadra';
UPDATE schemes SET name_hi = 'फसल विविधीकरण प्रोत्साहन योजना (पंजाब)' WHERE id = 'pb-crop-diversification';
UPDATE schemes SET name_hi = 'पंजाब राज्य वृद्धावस्था पेंशन' WHERE id = 'pb-old-age-pension';
UPDATE schemes SET name_hi = 'पंजाब मैट्रिकोत्तर छात्रवृत्ति' WHERE id = 'pb-post-matric-scholarship';
UPDATE schemes SET name_hi = 'मुख्यमंत्री तीर्थ यात्रा योजना (पंजाब)' WHERE id = 'pb-tirath-yatra';
UPDATE schemes SET name_hi = 'पंजाब विधवा पेंशन' WHERE id = 'pb-widow-pension';
UPDATE schemes SET name_hi = 'आयुष्मान भारत प्रधानमंत्री जन आरोग्य योजना' WHERE id = 'pm-jay-ayushman';
UPDATE schemes SET name_hi = 'प्रधानमंत्री किसान सम्मान निधि' WHERE id = 'pm-kisan';
UPDATE schemes SET name_hi = 'प्रधानमंत्री आवास योजना – ग्रामीण' WHERE id = 'pmay-gramin';
UPDATE schemes SET name_hi = 'पुदुचेरी वृद्धावस्था पेंशन' WHERE id = 'py-old-age-pension';
UPDATE schemes SET name_hi = 'पुदुचेरी मैट्रिकोत्तर छात्रवृत्ति' WHERE id = 'py-post-matric-scholarship';
UPDATE schemes SET name_hi = 'मुख्यमंत्री अनुप्रति कोचिंग योजना (राजस्थान)' WHERE id = 'rajasthan-anuprati-coaching';
UPDATE schemes SET name_hi = 'मुख्यमंत्री चिरंजीवी स्वास्थ्य बीमा योजना (राजस्थान)' WHERE id = 'rajasthan-chiranjeevi-bima';
UPDATE schemes SET name_hi = 'मुख्यमंत्री किसान सम्मान निधि (राजस्थान)' WHERE id = 'rajasthan-kisan-samman';
UPDATE schemes SET name_hi = 'लाडो प्रोत्साहन योजना (राजस्थान)' WHERE id = 'rajasthan-lado-protsahan';
UPDATE schemes SET name_hi = 'मुख्यमंत्री वृद्धजन सम्मान पेंशन योजना (राजस्थान)' WHERE id = 'rajasthan-vridhjan-pension';
UPDATE schemes SET name_hi = 'राष्ट्रीय वयोश्री योजना' WHERE id = 'rashtriya-vayoshri-yojana';
UPDATE schemes SET name_hi = 'सिक्किम राज्य वृद्धावस्था पेंशन' WHERE id = 'sk-old-age-pension';
UPDATE schemes SET name_hi = 'सिक्किम राज्य छात्रवृत्ति' WHERE id = 'sk-state-scholarship';
UPDATE schemes SET name_hi = 'सुकन्या समृद्धि योजना' WHERE id = 'sukanya-samriddhi-yojana';
UPDATE schemes SET name_hi = 'मुख्यमंत्री नाश्ता योजना (तमिलनाडु)' WHERE id = 'tn-breakfast-scheme';
UPDATE schemes SET name_hi = 'किसानों के लिए मुफ़्त बिजली (तमिलनाडु)' WHERE id = 'tn-free-power-farmers';
UPDATE schemes SET name_hi = 'कलैग्नर महिला अधिकार राशि' WHERE id = 'tn-magalir-urimai-thogai';
UPDATE schemes SET name_hi = 'पुथुमई पेन योजना' WHERE id = 'tn-puthumai-penn';
UPDATE schemes SET name_hi = 'तमिल पुधलवन योजना' WHERE id = 'tn-tamil-pudhalvan';
UPDATE schemes SET name_hi = 'मुख्यमंत्री किसान कल्याण योजना (त्रिपुरा)' WHERE id = 'tr-kisan-kalyan';
UPDATE schemes SET name_hi = 'त्रिपुरा वृद्धावस्था पेंशन' WHERE id = 'tr-old-age-pension';
UPDATE schemes SET name_hi = 'आसरा पेंशन (तेलंगाना)' WHERE id = 'ts-aasara-pension';
UPDATE schemes SET name_hi = 'डबल बेडरूम आवास योजना (तेलंगाना)' WHERE id = 'ts-double-bedroom';
UPDATE schemes SET name_hi = 'तेलंगाना ई-पास शुल्क प्रतिपूर्ति' WHERE id = 'ts-epass';
UPDATE schemes SET name_hi = 'महालक्ष्मी योजना (तेलंगाना)' WHERE id = 'ts-mahalakshmi';
UPDATE schemes SET name_hi = 'रायथु बंधु' WHERE id = 'ts-rythu-bandhu';
UPDATE schemes SET name_hi = 'उत्तराखंड वृद्धावस्था पेंशन' WHERE id = 'uk-old-age-pension';
UPDATE schemes SET name_hi = 'उत्तराखंड राज्य छात्रवृत्ति' WHERE id = 'uk-state-scholarship';
UPDATE schemes SET name_hi = 'मुख्यमंत्री कन्या सुमंगला योजना (उत्तर प्रदेश)' WHERE id = 'up-kanya-sumangala';
UPDATE schemes SET name_hi = 'मुख्यमंत्री कृषक दुर्घटना कल्याण योजना (उत्तर प्रदेश)' WHERE id = 'up-kisan-durghatna';
UPDATE schemes SET name_hi = 'उत्तर प्रदेश पोस्ट-मैट्रिक छात्रवृत्ति' WHERE id = 'up-post-matric-scholarship';
UPDATE schemes SET name_hi = 'निराश्रित विधवा पेंशन योजना (उत्तर प्रदेश)' WHERE id = 'up-vidhwa-pension';
UPDATE schemes SET name_hi = 'उत्तर प्रदेश वृद्धजन पेंशन' WHERE id = 'up-vridhjan-pension';
UPDATE schemes SET name_hi = 'कन्याश्री प्रकल्प (पश्चिम बंगाल)' WHERE id = 'wb-kanyashree';
UPDATE schemes SET name_hi = 'कृषक बंधु योजना' WHERE id = 'wb-krishak-bandhu';
UPDATE schemes SET name_hi = 'लक्ष्मीर भंडार (पश्चिम बंगाल)' WHERE id = 'wb-lakshmir-bhandar';
UPDATE schemes SET name_hi = 'पश्चिम बंगाल छात्र क्रेडिट कार्ड' WHERE id = 'wb-student-credit-card';
UPDATE schemes SET name_hi = 'स्वास्थ्य साथी (पश्चिम बंगाल)' WHERE id = 'wb-swasthya-sathi';


-- Hindi detail copy for the timed-mission examples and the additional student route.
UPDATE schemes SET description_hi = 'खेती योग्य भूमि वाले किसान परिवारों को हर साल तीन किस्तों में सीधे बैंक खाते में आय सहायता दी जाती है।' WHERE id = 'pm-kisan';
UPDATE schemes SET benefit_hi = '₹6,000 प्रति वर्ष, ₹2,000 की तीन किस्तों में' WHERE id = 'pm-kisan';
UPDATE schemes SET eligibility_hi = '["खेती योग्य भूमि किसान परिवार के नाम पर हो","आधार से जुड़ा बैंक खाता हो और ई-केवाईसी पूरी हो"]' WHERE id = 'pm-kisan';
UPDATE schemes SET documents_hi = '["आधार कार्ड","भूमि रिकॉर्ड (खाता/खसरा)","बैंक पासबुक"]' WHERE id = 'pm-kisan';
UPDATE schemes SET how_to_apply_hi = 'PM-किसान पोर्टल पर या नज़दीकी सामान्य सेवा केंद्र पर आधार और भूमि रिकॉर्ड के साथ पंजीकरण करें, फिर ई-केवाईसी पूरी करें।' WHERE id = 'pm-kisan';
UPDATE schemes SET apply_steps_hi = '["PM-किसान पोर्टल या सेवा केंद्र पर पंजीकरण करें","भूमि और बैंक विवरण जमा करें","आधार ई-केवाईसी पूरी करें"]' WHERE id = 'pm-kisan';
UPDATE schemes SET description_hi = 'उत्तर प्रदेश के मान्यता प्राप्त संस्थानों में कक्षा 10 के बाद पढ़ रहे विद्यार्थियों के लिए छात्रवृत्ति और शुल्क प्रतिपूर्ति।' WHERE id = 'up-post-matric-scholarship';
UPDATE schemes SET benefit_hi = 'पाठ्यक्रम और वर्ग के अनुसार शिक्षण शुल्क की प्रतिपूर्ति तथा रखरखाव भत्ता।' WHERE id = 'up-post-matric-scholarship';
UPDATE schemes SET eligibility_hi = '["उत्तर प्रदेश के मूल निवासी हों","मान्यता प्राप्त मैट्रिक के बाद के पाठ्यक्रम में नामांकित हों","वर्ग के अनुसार परिवार की सालाना आय निर्धारित सीमा में हो (सामान्य वर्ग के लिए ₹2 लाख तक)"]' WHERE id = 'up-post-matric-scholarship';
UPDATE schemes SET documents_hi = '["आधार कार्ड","आय और जाति प्रमाणपत्र","पिछले वर्ष की अंकसूची","शुल्क रसीद और बैंक विवरण"]' WHERE id = 'up-post-matric-scholarship';
UPDATE schemes SET how_to_apply_hi = 'उत्तर प्रदेश छात्रवृत्ति पोर्टल पर ऑनलाइन आवेदन भरें, उसकी प्रिंट प्रति संस्थान में जमा करें और पावती संभालकर रखें।' WHERE id = 'up-post-matric-scholarship';
UPDATE schemes SET apply_steps_hi = '["उत्तर प्रदेश छात्रवृत्ति पोर्टल पर पंजीकरण करें","मैट्रिकोत्तर छात्रवृत्ति का आवेदन और दस्तावेज़ भरें","प्रिंट प्रति संस्थान में जमा कर पावती लें"]' WHERE id = 'up-post-matric-scholarship';
UPDATE schemes SET description_hi = 'महाराष्ट्र के वरिष्ठ नागरिकों को स्वास्थ्य और रोज़मर्रा की ज़रूरतों के लिए वार्षिक आर्थिक सहायता।' WHERE id = 'maharashtra-vayoshri';
UPDATE schemes SET benefit_hi = '₹3,000 प्रति वर्ष की सहायता' WHERE id = 'maharashtra-vayoshri';
UPDATE schemes SET eligibility_hi = '["65 वर्ष या उससे अधिक आयु हो","महाराष्ट्र के निवासी हों","राष्ट्रीय खाद्य सुरक्षा योजना के लाभार्थी हों या पात्रता मानदंड पूरे करते हों"]' WHERE id = 'maharashtra-vayoshri';
UPDATE schemes SET documents_hi = '["आधार कार्ड","आयु प्रमाण","राशन कार्ड","बैंक खाते का विवरण"]' WHERE id = 'maharashtra-vayoshri';
UPDATE schemes SET how_to_apply_hi = 'जिले के समाज कल्याण कार्यालय या निर्धारित शिविर में आवेदन करें।' WHERE id = 'maharashtra-vayoshri';
UPDATE schemes SET apply_steps_hi = '["समाज कल्याण कार्यालय या शिविर से आवेदन पत्र लें","आयु, निवास और पात्रता के दस्तावेज़ संलग्न करें","आवेदन जमा करके पावती रखें"]' WHERE id = 'maharashtra-vayoshri';

INSERT OR REPLACE INTO schemes
  (id, name, description, state_code, target_group, name_hi, description_hi, benefit, benefit_hi, eligibility, eligibility_hi, documents, documents_hi, how_to_apply, how_to_apply_hi, official_url, scheme_url, apply_mode, apply_steps, apply_steps_hi, min_age, max_age, max_annual_income_inr, requires_farmer, requires_graduate, gender, created_at, updated_at)
VALUES
  ('ka-sc-post-matric-scholarship', 'Karnataka SC Post-Matric Scholarship', 'Post-matric scholarship support for Scheduled Caste students enrolled in recognised courses in Karnataka. Awards are set by course and applicable government norms.', 'karnataka', 'students', 'कर्नाटक अनुसूचित जाति मैट्रिकोत्तर छात्रवृत्ति', 'कर्नाटक के मान्यता प्राप्त मैट्रिकोत्तर पाठ्यक्रमों में पढ़ रहे अनुसूचित जाति के विद्यार्थियों के लिए छात्रवृत्ति सहायता। राशि पाठ्यक्रम और लागू सरकारी मानदंडों के अनुसार तय होती है।', 'Tuition and maintenance support as set by course and government norms', 'पाठ्यक्रम और सरकारी मानदंडों के अनुसार शिक्षण शुल्क तथा रखरखाव सहायता', '["Belong to a Scheduled Caste community","Enrolled in a recognised post-matric course in Karnataka","Annual family income within the applicable limit (up to ₹2.5 lakh for this SC post-matric route)"]', '["अनुसूचित जाति समुदाय से हों","कर्नाटक के मान्यता प्राप्त मैट्रिकोत्तर पाठ्यक्रम में नामांकित हों","परिवार की सालाना आय लागू सीमा में हो (अनुसूचित जाति की इस मैट्रिकोत्तर छात्रवृत्ति के लिए ₹2.5 लाख तक)"]', '["Aadhaar card","Caste certificate","Income certificate","Current course admission or fee record","Bank account details"]', '["आधार कार्ड","जाति प्रमाणपत्र","आय प्रमाणपत्र","वर्तमान पाठ्यक्रम में प्रवेश या शुल्क का प्रमाण","बैंक खाते का विवरण"]', 'Apply through Karnataka’s State Scholarship Portal (SSP); the institution verifies the submitted course and student details.', 'कर्नाटक के राज्य छात्रवृत्ति पोर्टल (SSP) पर आवेदन करें; संस्थान पाठ्यक्रम और विद्यार्थी के विवरण का सत्यापन करता है।', 'https://ssp.postmatric.karnataka.gov.in/', 'https://ssp.postmatric.karnataka.gov.in/', 'online', '["Register on SSP and select the post-matric SC scholarship","Enter course, income and caste-certificate details","Submit and follow the institution verification status"]', '["SSP पर पंजीकरण कर अनुसूचित जाति की मैट्रिकोत्तर छात्रवृत्ति चुनें","पाठ्यक्रम, आय और जाति प्रमाणपत्र का विवरण भरें","आवेदन जमा करके संस्थान के सत्यापन की स्थिति देखें"]', 15, 35, 250000, 0, 0, NULL, '2026-12-09 09:00:00', '2026-12-09 09:00:00');


-- Hindi benefits for the surfaced farmer-accident and senior-assistance cards.
UPDATE schemes SET benefit_hi = 'दुर्घटना में मृत्यु पर ₹5 लाख; दिव्यांगता की स्थिति में गंभीरता के अनुसार सहायता।' WHERE id = 'up-kisan-durghatna';
UPDATE schemes SET benefit_hi = 'ज़रूरत के आकलन के अनुसार चलने की छड़ी, श्रवण यंत्र और चश्मे जैसे सहायक उपकरण मुफ़्त।' WHERE id = 'rashtriya-vayoshri-yojana';
