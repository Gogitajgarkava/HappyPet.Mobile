# HappyPet.Mobile

HappyPet-ის მობილური აპლიკაცია — Expo (React Native) + Expo Router.

## რა მუშაობს ამ ეტაპზე

- შესვლა და გასვლა (refresh token ინახება `expo-secure-store`-ში)
- ჩემი ცხოველების სია და ცხოველის დეტალები ვაქცინაციის ისტორიით
- ქართული / ინგლისური, ნათელი / მუქი თემა

## ტელეფონზე გაშვება

1. დააინსტალირე **Expo Go** ტელეფონზე. ტელეფონი და კომპიუტერი ერთ Wi-Fi-ზე უნდა იყოს.
2. Visual Studio-ში აირჩიე **mobile** launch profile და დააჭირე F5. API გაიხსნება პორტზე `5246`.
3. ამ საქაღალდეში:

   ```bash
   npm install
   npm run start:lan
   ```

4. დაასკანერე QR კოდი (Android: Expo Go-დან; iOS: კამერით).
5. თუ Windows Firewall ნებართვას ითხოვს `dotnet`-ისთვის ან `node`-ისთვის, დაუშვი **Private** ქსელში.

`mobile` პროფილი API-ს ლოკალურ ქსელში ხსნის დაშიფვრის გარეშე (HTTP). გამოიყენე მხოლოდ სანდო ქსელში.

სხვა მისამართზე მდებარე API-სთვის შექმენი `.env.local` (იხილე `.env.example`).

## შემოწმება

```bash
npm run typecheck
npm run lint
```
