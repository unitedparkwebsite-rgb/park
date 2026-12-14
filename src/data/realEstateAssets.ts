export interface RealEstateAssetPhoto {
  id: string;
  src: string;
  width: number;
  height: number;
  labelAr: string;
  labelEn: string;
  captionAr: string;
  captionEn: string;
  altAr: string;
  altEn: string;
}

export interface RealEstateAssetInternalRecord {
  id: string;
  slug: string;
  code: string;
  publishApproved: boolean;
  nameAr: string;
  nameEn: string;
  locationLabelAr: string;
  locationLabelEn: string;
  countryAr: string;
  countryEn: string;
  assetTypeAr: string;
  assetTypeEn: string;
  ownershipBadgeAr: string;
  ownershipBadgeEn: string;
  ownerNameAr: string;
  ownerNameEn: string;
  descriptionAr: string;
  descriptionEn: string;
  googleMapsUrl: string;
  approvedImage?: string;
  photos: RealEstateAssetPhoto[];
}

export const REAL_ESTATE_INTERNAL_ASSETS: RealEstateAssetInternalRecord[] = [
  {
    id: "RE-ASSET-01",
    slug: "eshbelia-tower-jeddah",
    code: "01",
    publishApproved: true,
    nameAr: "برج إشبيليا",
    nameEn: "Eshbelia Tower",
    locationLabelAr: "جدة — حي الرويس",
    locationLabelEn: "Jeddah — Al-Ruwais District",
    countryAr: "المملكة العربية السعودية",
    countryEn: "Saudi Arabia",
    assetTypeAr: "برج تجاري ومكتبي",
    assetTypeEn: "Commercial & Office Tower",
    ownershipBadgeAr: "أصل عقاري مملوك لمجموعة بارك المتحدة",
    ownershipBadgeEn: "Owned Real Estate Asset — United Park Group",
    ownerNameAr: "مجموعة بارك المتحدة",
    ownerNameEn: "United Park Group",
    descriptionAr:
      "برج تجاري ومكتبي يقع في حي الرويس بمدينة جدة، ويُعد من الأصول العقارية المملوكة لمجموعة بارك المتحدة المخصصة لاحتضان الأنشطة التجارية والمكتبية في أحد المحاور الحضرية النشطة بالمدينة.",
    descriptionEn:
      "A commercial and office tower located in Al-Ruwais District, Jeddah, held within United Park Group's owned real estate portfolio to accommodate commercial and corporate office activities along an active urban corridor.",
    googleMapsUrl: "https://maps.app.goo.gl/DkdULBKtYyNssxHF9?g_st=awb",
    approvedImage: "/images/real-estate/eshbelia-tower-exterior.webp",
    photos: [
      {
        id: "primary-exterior",
        src: "/images/real-estate/eshbelia-tower-exterior.webp",
        width: 1179,
        height: 1557,
        labelAr: "الواجهة الزجاجية الرئيسية",
        labelEn: "Primary Glass Elevation",
        captionAr: "الواجهة الزجاجية والركنية لبرج إشبيليا — حي الرويس، جدة",
        captionEn: "Primary glass curtain-wall and corner elevation — Al-Ruwais, Jeddah",
        altAr:
          "الواجهة المعمارية الخارجية الكاملة لبرج إشبيليا المملوك لمجموعة بارك المتحدة في حي الرويس بمدينة جدة",
        altEn:
          "Full exterior architectural facade of Eshbelia Tower owned by United Park Group in Al-Ruwais District, Jeddah",
      },
      {
        id: "entrance-elevation",
        src: "/images/real-estate/eshbelia-tower-entrance-elevation.webp",
        width: 1179,
        height: 1000,
        labelAr: "واجهة المدخل الإداري",
        labelEn: "Main Entrance Elevation",
        captionAr: "الواجهة الأمامية ومدخل المكاتب الإدارية لبرج إشبيليا",
        captionEn: "Front architectural elevation and main office entrance of Eshbelia Tower",
        altAr:
          "الواجهة الأمامية ومدخل المكاتب لبرج إشبيليا التجاري والمكتبي في حي الرويس بجدة",
        altEn:
          "Front elevation and main office entrance of Eshbelia Tower in Al-Ruwais District, Jeddah",
      },
    ],
  },
];

export function getPublishedRealEstateAssets(): RealEstateAssetInternalRecord[] {
  return REAL_ESTATE_INTERNAL_ASSETS.filter((asset) => asset.publishApproved);
}
