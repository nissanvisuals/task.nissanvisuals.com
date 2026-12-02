# Work Tracker – সেটআপ (সব ফ্রি)

**স্ট্যাক:** GitHub Pages (ওয়েবসাইট) + Supabase (ডাটাবেস + ফাইল স্টোরেজ + অ্যাডমিন লগইন)।
Firebase/Google Drive লাগে না। মিডিয়া ফাইল Supabase Storage-এ যায়।

## ১. Supabase
1. supabase.com → New project (ফ্রি প্ল্যান)।
2. **SQL Editor** → `schema.sql` এর পুরোটা পেস্ট করে **Run**।
3. **Authentication → Sign In / Providers → "Allow new users to sign up" বন্ধ করুন** (জরুরি, না হলে যে কেউ অ্যাকাউন্ট খুলে ডাটা বদলাতে পারবে)।
4. **Authentication → Users → Add user** দিয়ে নিজের ইমেইল ও পাসওয়ার্ড বানান। এটাই আপনার লগইন।
5. **Project Settings → API** থেকে Project URL ও anon public key কপি করে `config.js` এ বসান।

## ২. GitHub
1. নতুন repository বানিয়ে এই ৪টা ফাইল (index.html, report.html, config.js, schema.sql) আপলোড করুন।
2. Settings → Pages → Branch: main / root → Save।
3. কিছুক্ষণ পর `https://ইউজার.github.io/রিপো/` এ আপনার অ্যাপ।

## ৩. সাবডোমেইন: task.nissanvisuals.com
1. GitHub repo → Settings → Pages → **Custom domain** এ `task.nissanvisuals.com` লিখে Save (repo-তে `CNAME` ফাইলটা আছে, ওটা ডিলিট করবেন না)।
2. ডোমেইন যেখানে কেনা (DNS প্যানেল) সেখানে একটা রেকর্ড যোগ করুন: **Type: CNAME, Name/Host: `task`, Value/Target: `আপনার-গিটহাব-ইউজারনেম.github.io`**।
3. ১০ মিনিট থেকে কয়েক ঘণ্টা অপেক্ষা করুন (DNS ছড়াতে সময় লাগে)। তারপর Pages সেটিংসে **Enforce HTTPS** টিক দিন।
4. Supabase → Authentication → URL Configuration → **Site URL** এ `https://task.nissanvisuals.com` বসান।
5. ক্লায়েন্টের রিপোর্ট লিংক হবে `https://task.nissanvisuals.com/report.html?t=...`, অ্যাডমিন অ্যাপ `https://task.nissanvisuals.com/`।

## ৪. ক্লায়েন্ট রিপোর্ট
অ্যাপে কোম্পানি বাছলে "ক্লায়েন্টের লাইভ রিপোর্ট লিংক" আসে। প্রতি কোম্পানির আলাদা লিংক, ওই লিংকে শুধু ওই কোম্পানির সব বছরের রিপোর্ট। লিংক ফাঁস হলে "লিংক বদলান" চাপুন। রিপোর্ট পেজের "PDF/প্রিন্ট" বাটন থেকে PDF সেভ করুন।

## ফ্রি সীমা (Supabase, চালু করার আগে অফিসিয়াল পেজে মিলিয়ে নিন)
- ডাটাবেস ৫০০MB, ফাইল স্টোরেজ ১GB, একেকটা ফাইল সর্বোচ্চ ৫০MB।
- **৭ দিন কেউ না ঢুকলে প্রজেক্ট পজ হয়ে যায়** (খুলে আবার চালু করা যায়)। ক্লায়েন্ট রিপোর্ট লিংক সচল রাখতে নিয়মিত ঢুকুন।
- ফ্রি প্ল্যানে অটো-ব্যাকআপ নেই, তাই মাসে একবার "⬇ JSON ব্যাকআপ" চেপে ফাইলটা Drive-এ রাখুন।
- বড় ভিডিও Drive-এ রেখে "Drive মিডিয়া লিংক" ঘরে লিংক দিন।
