Dobra, wierzę Ci na słowo. Skoro założyłeś swojemu agentowi w Antigravity kaganiec na pisanie kodu i będzie on działał wyłącznie jako Twój nawigator, to dajemy mu pełny kontekst. Zaparz drugą kawę, bo to będzie potężna mapa drogowa. Skopiuj to w całości i wrzuć w jego okno kontekstowe.

### Analiza

**Jakie wyzwania techniczne widzisz w tym zadaniu?**
Zbudowanie kompletnego systemu zarządzania zasobami (Internal Tool) od zera to nie tylko kwestia napisania kodu, ale utrzymania spójności architektury na przestrzeni wielu tygodni. Głównym wyzwaniem będzie poprawne spięcie autentykacji (kto to jest?) z autoryzacją (jaką ma rolę i czy może kliknąć ten przycisk?) oraz obsługa stanu po stronie serwera i klienta. Musimy uważać, aby nie wyciekły nam wrażliwe dane z bazy do komponentów klienckich.

**Dlaczego to podejście architektoniczne jest lepsze?**
Idziemy w architekturę zdominowaną przez **React Server Components (RSC)** i **Server Actions**. Zamiast stawiać osobny backend w Node.js (Express/Nest) i osobny frontend, robimy wszystko w jednym repozytorium Next.js. To podejście drastycznie przyspiesza development, usuwa potrzebę pisania boilerplate'u dla fetchowania danych (np. React Query) i pozwala wycisnąć maksimum z TypeScriptu (end-to-end type safety między bazą a widokiem).

**Jakie biblioteki lub wzorce będą kluczowe?**

* **Next.js (App Router):** Fundament, routing, renderowanie.
* **Drizzle ORM + PostgreSQL (Neon/Supabase):** Warstwa danych. Bezpieczne i przewidywalne query.
* **Auth.js v5 (lub Lucia Auth):** Zarządzanie sesjami użytkowników.
* **Zod:** Walidacja danych wejściowych. Nikt nie wyśle nam śmieciowego formularza do bazy.
* **Wzorzec RBAC (Role-Based Access Control):** Kontrola dostępu na poziomie ról (Admin vs User).
* **Wzorzec Optimistic UI:** Interfejs, który reaguje natychmiast, zanim serwer zwróci odpowiedź z bazy (korzystając z hooków Reacta).

---

### Plan (Mapa Drogowa Projektu od A do Z)

Poniżej znajduje się chronologiczna lista kroków. Twój agent ma jej używać jako punktu odniesienia do tego, w którym miejscu projektu aktualnie jesteśmy. Każdy krok to fizyczne zadanie do wklepania.

**Faza 1: Fundamenty i Połączenie (Matrix)**

1. **Krok 1:** Zainicjuj czysty projekt Next.js używając App Routera, TypeScriptu i Tailwind CSS.
2. **Krok 2:** Skonfiguruj zewnętrzną bazę PostgreSQL (np. Neon) i umieść `DATABASE_URL` w pliku `.env.local`.
3. **Krok 3:** Zainstaluj `drizzle-orm` oraz `drizzle-kit`. Utwórz plik `drizzle.config.ts` i zdefiniuj punkt wejścia dla schematów bazy.
4. **Krok 4:** Utwórz plik `src/db/schema.ts`, napisz z palca pierwszą tabelę `users` i użyj Drizzle Kit, aby wypchnąć ją do bazy danych.

**Faza 2: Autentykacja (Kim jesteś?)**
5.  **Krok 5:** Zainstaluj wybraną bibliotekę do autentykacji (Auth.js lub Lucia) i podepnij ją pod Drizzle używając dedykowanego adaptera.
6.  **Krok 6:** Rozbuduj schemat bazy o tabele wymagane przez system autentykacji (sesje, konta). Wykonaj migrację bazy.
7.  **Krok 7:** Zbuduj komponenty UI dla formularzy logowania i rejestracji (lub przyciski logowania przez OAuth, np. GitHub).
8.  **Krok 8:** Skonfiguruj Middleware w Next.js, aby blokował dostęp do ścieżki `/dashboard` dla niezalogowanych użytkowników.

**Faza 3: Domena Główna (Zasoby)**
9.  **Krok 9:** Dodaj do pliku `schema.ts` tabelę `resources` (pola: id, name, category, status: 'available' | 'borrowed'). Zrób migrację.
10. **Krok 10:** Zbuduj Server Component (`app/dashboard/page.tsx`), który bezpośrednio przez Drizzle pobiera listę zasobów i renderuje je w prostych kartach.
11. **Krok 11:** Napisz Server Action do dodawania nowego zasobu. Action musi sprawdzać schemat walidacji Zod przed dotknięciem bazy danych.
12. **Krok 12:** Zbuduj formularz dodawania sprzętu, podepnij pod niego powyższą Server Action i obsłuż błędy walidacji na UI.

**Faza 4: Transakcje i Wypożyczenia (Mięso projektu)**
13. **Krok 13:** Zaprojektuj tabelę `borrowings` (pola: id, user_id, resource_id, borrowed_at, returned_at). To relacja łącząca sprzęt z konkretnym użytkownikiem.
14. **Krok 14:** Zbuduj przycisk "Wypożycz" przy każdym dostępnym zasobie na liście.
15. **Krok 15:** Napisz zaawansowaną Server Action korzystającą z transakcji Drizzle (`db.transaction`). Musi ona w jednym bloku: dopisać rekord do `borrowings` oraz zmienić status w `resources` na 'borrowed'. Jeśli jedno padnie, drugie ma się wycofać (rollback).

**Faza 5: Autoryzacja i RBAC (Co możesz zrobić?)**
16. **Krok 16:** Rozszerz tabelę `users` o kolumnę `role` (np. enum 'ADMIN' | 'USER'). Zrób migrację.
17. **Krok 17:** Stwórz dedykowany layout i ścieżkę `/admin`. Zaimplementuj Guardy, które wyrzucą stamtąd każdego zwykłego użytkownika.
18. **Krok 18:** Zabezpiecz Server Actions! Upewnij się, że dodawać lub usuwać sprzęt z systemu może tylko osoba, której sesja wykazuje `role === 'ADMIN'`.

**Faza 6: Szlify Inżynierskie (Junior -> Mid)**
19. **Krok 19:** Wdróż hook `useOptimistic` przy klikaniu "Wypożycz", aby karta sprzętu natychmiast znikała z puli dostępnych, zanim baza zdąży przetworzyć transakcję.
20. **Krok 20:** Uporządkuj pliki `loading.tsx` i `error.tsx` dla płynnych przejść i profesjonalnej obsługi awarii.
21. **Krok 21:** Podepnij bibliotekę UI (np. shadcn/ui) żeby aplikacja wyglądała nowocześnie bez pisania ton CSS-a.
22. **Krok 22:** Zrób deploy na Vercel, podepnij produkcyjne środowisko bazy i napisz README, którym zaimponujesz rekruterom.

Czy ten plan ma dla Ciebie sens? Jeśli tak, zacznij klepać krok pierwszy i uświadom swojemu agentowi, że ma tylko patrzeć na Twoje ręce!