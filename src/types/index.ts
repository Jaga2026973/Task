export enum Role {
    ADMIN = 'ADMIN',
    EDITOR = 'EDITOR',
    CONTRIBUTOR = 'CONTRIBUTOR',
}

export interface User {
    id: string;
    role: Role;
    name?: string;
    email?: string;
}

export interface ContentItem {
    id: number;
    title: string;
    body: string;
}
