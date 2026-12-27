export const SERVICE_IMAGES: Record<string, string> = {
  'residential-property-sales': '/src/assets/images/prop_cantonments_villa_1798306520381.jpg',
  'commercial-property-sales': '/src/assets/images/prop_osu_commercial_1798306519818.jpg',
  'property-leasing': '/src/assets/images/prop_airport_penthouse_1798306519923.jpg',
  'property-management': '/src/assets/images/prop_east_legon_townhouse_1798306520313.jpg',
  'real-estate-investment-advisory': '/src/assets/images/hero_accra_residence_1798306519220.jpg',
  'land-sales': '/src/assets/images/prop_aburi_land_plot_1798306522415.jpg',
  'property-development': '/src/assets/images/hero_americh_estate_v2_1798307695160.jpg',
};

export function getServiceImage(slug: string): string {
  return SERVICE_IMAGES[slug] || '/src/assets/images/prop_cantonments_villa_1798306520381.jpg';
}
