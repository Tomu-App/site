/** A header menu. `byHover` while only the pointer holds it open: then it closes as the pointer leaves. */
export type Menu = { open: boolean; byHover: boolean };

export const enterMenu = (menu: Menu): Menu => (menu.open ? menu : { open: true, byHover: true });

export const leaveMenu = (menu: Menu): Menu => (menu.byHover ? { open: false, byHover: false } : menu);

/** The first click on a hovered menu keeps it open, any other click toggles it. */
export const clickMenu = (menu: Menu): Menu => ({ open: menu.byHover || !menu.open, byHover: false });
