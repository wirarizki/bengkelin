// Test script - jalankan di browser console untuk debug
// Paste semua baris ini ke F12 → Console

const SUPABASE_URL = 'https://dyqetpsrjlsefltvgjrb.supabase.co'
const SUPABASE_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImR5cWV0cHNyamxzZWZsdHZnanJiIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Nzc5OTY4MzcsImV4cCI6MjA5MzU3MjgzN30.9P3iNNP5nnnnWiadqRn7jVBtGS7erwuBWkgyf97i1Ds'

// Test 1: ping Supabase
fetch(`${SUPABASE_URL}/rest/v1/`, { headers: { apikey: SUPABASE_KEY } })
  .then(r => console.log('✅ Supabase reachable, status:', r.status))
  .catch(e => console.error('❌ Supabase unreachable:', e))

// Test 2: cek env vars terbaca
console.log('VITE_SUPABASE_URL:', import.meta?.env?.VITE_SUPABASE_URL ?? 'TIDAK TERBACA ❌')
