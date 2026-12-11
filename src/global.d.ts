declare module "*.css" {
    const content: { [className: string]: string };
    export default content;
}

declare module "*.scss" {
    const content: { [className: string]: string };
    export default content;
}

declare module "@/app/(studio-admin)/studio-admin.css" {
    const content: { [className: string]: string };
    export default content;
}
