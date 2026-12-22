import { isCuisineOrigin, type CuisineOrigin } from "@/lib/cook-application";
import { en, type Copy } from "@/lib/i18n/en";

type ErrorCopy = Copy["errors"];

export type FieldErrors = {
  fullName?: string;
  email?: string;
  password?: string;
  confirmPassword?: string;
  accountRole?: string;
};

export type ApplicationFieldErrors = {
  bio?: string;
  specialties?: string;
  bioZh?: string;
  specialtiesZh?: string;
  cuisineOrigin?: string;
  zone?: string;
  basePrice?: string;
  photos?: string;
  cv?: string;
};

const photoTypes = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
} as const;

type PhotoType = keyof typeof photoTypes;

export const photoMaxBytes = 5 * 1024 * 1024;
const cvMaxBytes = 10 * 1024 * 1024;

export type PreparedPhoto = {
  file: File;
  contentType: PhotoType;
  extension: (typeof photoTypes)[PhotoType];
};

export type PreparedCv = {
  file: File;
  contentType: "application/pdf";
  extension: "pdf";
};

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function readText(formData: FormData, key: string) {
  const value = formData.get(key);
  return typeof value === "string" ? value : "";
}

export function validateCredentials(input: {
  email: string;
  password: string;
  fullName?: string;
}, errors: ErrorCopy = en.errors) {
  const fieldErrors: FieldErrors = {};
  const email = input.email.trim().toLowerCase();
  const password = input.password;

  if (input.fullName !== undefined) {
    const fullName = input.fullName.trim();
    if (fullName.length < 2 || fullName.length > 80) {
      fieldErrors.fullName = errors.fullName;
    }
  }

  if (!emailPattern.test(email)) {
    fieldErrors.email = errors.email;
  }

  if (password.length < 8) {
    fieldErrors.password = errors.passwordShort;
  } else if (password.length > 72) {
    fieldErrors.password = errors.passwordLong;
  }

  return {
    fieldErrors,
    email,
    password,
    fullName: input.fullName?.trim(),
  };
}

export function validateNewPassword(
  password: string,
  confirmPassword: string,
  errors: ErrorCopy = en.errors,
) {
  const fieldErrors: FieldErrors = {};

  if (password.length < 8) {
    fieldErrors.password = errors.passwordShort;
  } else if (password.length > 72) {
    fieldErrors.password = errors.passwordLong;
  } else if (!/[A-Za-z]/.test(password) || !/\d/.test(password)) {
    fieldErrors.password = errors.passwordRules;
  }

  if (password !== confirmPassword) {
    fieldErrors.confirmPassword = errors.passwordMismatch;
  }

  return fieldErrors;
}

function readFiles(formData: FormData, key: string) {
  return formData.getAll(key).filter((value): value is File => {
    return value instanceof File && value.size > 0;
  });
}

function hasSignature(bytes: Uint8Array, type: PhotoType | "application/pdf") {
  if (type === "image/jpeg") {
    return bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
  }

  if (type === "image/png") {
    return (
      bytes.length >= 8 &&
      bytes[0] === 0x89 &&
      bytes[1] === 0x50 &&
      bytes[2] === 0x4e &&
      bytes[3] === 0x47
    );
  }

  if (type === "image/webp") {
    return (
      bytes.length >= 12 &&
      bytes[0] === 0x52 &&
      bytes[1] === 0x49 &&
      bytes[2] === 0x46 &&
      bytes[3] === 0x46 &&
      bytes[8] === 0x57 &&
      bytes[9] === 0x45 &&
      bytes[10] === 0x42 &&
      bytes[11] === 0x50
    );
  }

  return (
    bytes.length >= 5 &&
    bytes[0] === 0x25 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x44 &&
    bytes[3] === 0x46 &&
    bytes[4] === 0x2d
  );
}

async function matchesType(file: File, type: PhotoType | "application/pdf") {
  const bytes = new Uint8Array(await file.slice(0, 12).arrayBuffer());
  return hasSignature(bytes, type);
}

function isPhotoType(value: string): value is PhotoType {
  return value === "image/jpeg" || value === "image/png" || value === "image/webp";
}

export async function validateApplication(formData: FormData, errors: ErrorCopy = en.errors) {
  const fieldErrors: ApplicationFieldErrors = {};
  const bio = readText(formData, "bio").trim();
  const specialties = readText(formData, "specialties").trim();
  const bioZh = readText(formData, "bioZh").trim();
  const specialtiesZh = readText(formData, "specialtiesZh").trim();
  const cuisineOrigin = readText(formData, "cuisineOrigin");
  const zone = readText(formData, "zone").trim();
  const basePriceRaw = readText(formData, "basePrice").trim();
  const photos = readFiles(formData, "photos");
  const cvs = readFiles(formData, "cv");

  if (bio.length < 20 || bio.length > 1000) {
    fieldErrors.bio = errors.bio;
  }

  if (specialties.length < 2 || specialties.length > 120) {
    fieldErrors.specialties = errors.specialties;
  }

  if (bioZh.length < 20 || bioZh.length > 1000) {
    fieldErrors.bioZh = errors.bioZh;
  }

  if (specialtiesZh.length < 2 || specialtiesZh.length > 120) {
    fieldErrors.specialtiesZh = errors.specialtiesZh;
  }

  if (!isCuisineOrigin(cuisineOrigin)) {
    fieldErrors.cuisineOrigin = errors.cuisine;
  }

  if (zone.length < 2 || zone.length > 80) {
    fieldErrors.zone = errors.zone;
  }

  const basePriceEur = Number(basePriceRaw);
  if (!/^\d+$/.test(basePriceRaw) || basePriceEur < 1 || basePriceEur > 10000) {
    fieldErrors.basePrice = errors.basePrice;
  }

  const preparedPhotos: PreparedPhoto[] = [];
  if (photos.length < 1 || photos.length > 3) {
    fieldErrors.photos = errors.photos;
  } else {
    for (const photo of photos) {
      if (!isPhotoType(photo.type) || photo.size > photoMaxBytes) {
        fieldErrors.photos = errors.photoType;
        break;
      }

      if (!(await matchesType(photo, photo.type))) {
        fieldErrors.photos = errors.photoType;
        break;
      }

      preparedPhotos.push({
        file: photo,
        contentType: photo.type,
        extension: photoTypes[photo.type],
      });
    }
  }

  let preparedCv: PreparedCv | undefined;
  const cv = cvs[0];
  if (cvs.length !== 1 || !cv || cv.type !== "application/pdf" || cv.size > cvMaxBytes) {
    fieldErrors.cv = errors.cv;
  } else if (!(await matchesType(cv, "application/pdf"))) {
    fieldErrors.cv = errors.cv;
  } else {
    preparedCv = { file: cv, contentType: "application/pdf", extension: "pdf" };
  }

  if (Object.keys(fieldErrors).length > 0 || !isCuisineOrigin(cuisineOrigin) || !preparedCv) {
    return { fieldErrors };
  }

  return {
    fieldErrors,
    application: {
      bio,
      specialties,
      bioZh,
      specialtiesZh,
      cuisineOrigin: cuisineOrigin as CuisineOrigin,
      zone,
      basePriceEur,
      photos: preparedPhotos,
      cv: preparedCv,
    },
  };
}

export type ImageExtension = "jpg" | "png" | "webp";

export function imageExtension(contentType: string): ImageExtension | null {
  if (contentType === "image/jpeg") {
    return "jpg";
  }

  if (contentType === "image/png") {
    return "png";
  }

  if (contentType === "image/webp") {
    return "webp";
  }

  return null;
}

export function imageKind(bytes: Uint8Array): ImageExtension | null {
  if (hasSignature(bytes, "image/jpeg")) {
    return "jpg";
  }

  if (hasSignature(bytes, "image/png")) {
    return "png";
  }

  if (hasSignature(bytes, "image/webp")) {
    return "webp";
  }

  return null;
}

export type CookProfileFieldErrors = {
  bio?: string;
  specialties?: string;
  bioZh?: string;
  specialtiesZh?: string;
  cuisineOrigin?: string;
  zone?: string;
  basePrice?: string;
  photos?: string;
};

export function validateCookProfileFields(formData: FormData, errors: ErrorCopy = en.errors) {
  const fieldErrors: CookProfileFieldErrors = {};
  const bio = readText(formData, "bio").trim();
  const specialties = readText(formData, "specialties").trim();
  const bioZh = readText(formData, "bioZh").trim();
  const specialtiesZh = readText(formData, "specialtiesZh").trim();
  const cuisineOrigin = readText(formData, "cuisineOrigin");
  const zone = readText(formData, "zone").trim();
  const basePriceRaw = readText(formData, "basePrice").trim();

  if (bio.length < 20 || bio.length > 1000) {
    fieldErrors.bio = errors.bio;
  }

  if (specialties.length < 2 || specialties.length > 120) {
    fieldErrors.specialties = errors.specialties;
  }

  if (bioZh.length < 20 || bioZh.length > 1000) {
    fieldErrors.bioZh = errors.bioZh;
  }

  if (specialtiesZh.length < 2 || specialtiesZh.length > 120) {
    fieldErrors.specialtiesZh = errors.specialtiesZh;
  }

  if (!isCuisineOrigin(cuisineOrigin)) {
    fieldErrors.cuisineOrigin = errors.cuisine;
  }

  if (zone.length < 2 || zone.length > 80) {
    fieldErrors.zone = errors.zone;
  }

  const basePriceEur = Number(basePriceRaw);
  if (!/^\d+$/.test(basePriceRaw) || basePriceEur < 1 || basePriceEur > 10000) {
    fieldErrors.basePrice = errors.basePrice;
  }

  if (Object.keys(fieldErrors).length > 0 || !isCuisineOrigin(cuisineOrigin)) {
    return { fieldErrors };
  }

  return {
    fieldErrors,
    profile: {
      bio,
      specialties,
      bioZh,
      specialtiesZh,
      cuisineOrigin,
      zone,
      basePriceEur,
    },
  };
}

export type DishFieldErrors = {
  name?: string;
  nameZh?: string;
  price?: string;
  photo?: string;
};

export function validateDishFields(formData: FormData, errors: ErrorCopy = en.errors) {
  const fieldErrors: DishFieldErrors = {};
  const name = readText(formData, "name").trim();
  const nameZh = readText(formData, "nameZh").trim();
  const priceRaw = readText(formData, "price").trim();

  if (name.length < 2 || name.length > 80) {
    fieldErrors.name = errors.dishName;
  }

  if (nameZh.length < 2 || nameZh.length > 80) {
    fieldErrors.nameZh = errors.dishNameZh;
  }

  const priceEur = Number(priceRaw);
  if (!/^\d+$/.test(priceRaw) || priceEur < 1 || priceEur > 10000) {
    fieldErrors.price = errors.dishPrice;
  }

  if (Object.keys(fieldErrors).length > 0) {
    return { fieldErrors };
  }

  return { fieldErrors, dish: { name, nameZh, priceEur } };
}
