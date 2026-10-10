export const business = {
  name: 'Wadhwa Trophies',
  fullName: 'Wadhwa Trophies – Premium Corporate & Sports Awards',
  description:
    'Custom trophies, medals and mementos in Uttam Nagar, New Delhi. Wooden, fibre, acrylic and crystal awards for sports tournaments, schools and corporate celebrations.',
  phone: '+91 98731 79389',
  phoneHref: '+919873179389',
  whatsapp: '919873179389',
  address:
    'G-1/376, Ground Floor, Street 7, Dal Mill Road, Uttam Nagar, New Delhi 110059',
  google: 'https://share.google/0uGkosgoOwWBorHGY',
  instagram: 'https://www.instagram.com/wadhwatrophies/',
  facebook: 'https://www.facebook.com/1052971111243245',
};

export function whatsappUrl(
  message = 'Hello Wadhwa Trophies! I would like to enquire about trophies for my event.',
) {
  return `https://wa.me/${business.whatsapp}?text=${encodeURIComponent(message)}`;
}

export function siteUrl() {
  return process.env.SITE_URL?.replace(/\/$/, '') || 'http://localhost:3000';
}
