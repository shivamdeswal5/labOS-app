const PANEL_CATEGORIES = ['Hematology', 'Biochemistry', 'Clinical Pathology', 'Serology', 'Endocrinology', 'Microbiology'];

/** Select options; a category the lab already uses stays available even when it is not in the usual list. */
export const panelCategoryOptions = (current?: string) =>
  [...new Set([...PANEL_CATEGORIES, ...(current ? [current] : [])])].map((category) => ({ value: category, label: category }));
