// Recruitment for the Google Play closed test. Google requires at least 12 testers opted in for
// 14 continuous days before production access, so this call to action stays until Play is public.
// Joining is self-serve: membership of the Google Group is what makes an account eligible for the
// closed test, so nobody has to send us an email address or wait to be added by hand.
export const androidTesting = {
  guidePath: '/android-testing/',
  groupUrl: 'https://groups.google.com/g/glob2-android-testers',
  optInUrl: 'https://play.google.com/apps/testing/org.globulation2.glob2',
  storeUrl: 'https://play.google.com/store/apps/details?id=org.globulation2.glob2',
  feedbackUrl: 'https://github.com/Globulation2/glob2/issues',
  title: 'Android players: help us launch on Google Play',
  description: 'Globulation 2 needs 12 Android testers before Google will let us release it on Google Play. Joining takes about two minutes and three taps, and you get the game from Google Play straight away. Testers stay joined for at least 14 days and tell us what works and what breaks.',
  label: 'Join the Android test',
  shortLabel: 'Prefer Google Play? Join the Android test in 3 steps',
} as const;
