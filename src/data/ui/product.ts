import { BRANDS, CATEGORIES, MainCategory, SubCategory } from "@components/ListProduct"
import { KnownIssue } from "@utils/dataHelpers"

type SearchCase = {
    keyword: string,
    hasResult: boolean,
    name: string,
    knownIssue?: KnownIssue,
    smoke?: boolean
}
type FilterCategoryCase = {
    mainCategory: MainCategory,
    subCategory: SubCategory,
    hasResult: boolean,
    name: string,
    knownIssue?: KnownIssue
}
type FilterBrandCase = {
    brand: string,
    hasResult: boolean,
    name: string,
    knownIssue?: KnownIssue
}

export const ISSUES: Record<string, KnownIssue> = {
    SEARCH_RESULT: {
        kind: "assumption",
        reason: "Expects every listed product name to contain the keyword, but observed some results match only by category, which the list does not display; not in site spec. See docs.md > UI > Products"
    }
}

export const search: SearchCase[] = [
    { keyword: "", hasResult: true, name: "Empty string" },
    { keyword: " ", hasResult: true, name: "Only space" },
    { keyword: "a", hasResult: true, name: "Single character", },
    { keyword: "- pink", hasResult: true, name: "Special character" },
    { keyword: "GREEN", hasResult: true, name: "Uppercase" },
    { keyword: "TOP", hasResult: true, name: "Uppercase - Match Category name", knownIssue: ISSUES.SEARCH_RESULT },
    { keyword: "en top", hasResult: true, name: "Partial match", smoke: true },
    { keyword: "!Top", hasResult: false, name: "Special character - Non-existing name", smoke: true },
    { keyword: "  top", hasResult: false, name: "Multiple spaces - Non-existing name" },
]

export const filterCategory: FilterCategoryCase[] = [
    ...Object.entries(CATEGORIES).flatMap(([mainCategory, subCategory]) => {
        return subCategory.map((subCategory) => {
            return {
                mainCategory: mainCategory as MainCategory,
                subCategory: subCategory as SubCategory,
                hasResult: true,
                name: `${mainCategory} - ${subCategory}`,
            }
        })
    }),
]

export const filterBrand: FilterBrandCase[] = [
    ...BRANDS.map((brand) => {
        return {
            brand: brand,
            hasResult: true,
            name: brand,
        }
    }),
]

export const productData = [
    {
        name: "Fancy Green Top",
        category: "Women > Tops",
        price: "Rs. 700",
        img_src: "/get_product_picture/8",
        brand: "Polo"
    },
    {
        name: "Colour Blocked Shirt – Sky Blue",
        category: "Kids > Tops & Shirts",
        price: "Rs. 849",
        img_src: "/get_product_picture/24",
        brand: "Allen Solly Junior"
    }
]
