import React from 'react';

export const RouteIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" {...props}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 21v-3.822c0-.529.214-1.02.587-1.393l1.83-1.83a1.5 1.5 0 000-2.122l-1.83-1.83a1.5 1.5 0 00-1.393-.587V3m-6 6h12m-6 6h6" />
        <path strokeLinecap="round" strokeLinejoin="round" d="M6 3v4.178c0 .529.214 1.02.587 1.393l1.83 1.83a1.5 1.5 0 010 2.122l-1.83 1.83A1.5 1.5 0 016 16.822V21" />
    </svg>
);