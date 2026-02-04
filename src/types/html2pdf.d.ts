declare module 'html2pdf.js' {
    interface Html2PdfOptions {
        margin?: number | [number, number] | [number, number, number, number];
        filename?: string;
        image?: {
            type?: string;
            quality?: number;
        };
        html2canvas?: {
            scale?: number;
            useCORS?: boolean;
            letterRendering?: boolean;
            logging?: boolean;
        };
        jsPDF?: {
            unit?: string;
            format?: string | number[];
            orientation?: 'portrait' | 'landscape';
        };
        pagebreak?: {
            mode?: string | string[];
        };
    }

    interface Html2PdfWorker {
        set(opt: Html2PdfOptions): Html2PdfWorker;
        from(element: HTMLElement): Html2PdfWorker;
        save(): Promise<void>;
        outputPdf(type?: string): Promise<any>;
        then(callback: () => void): Html2PdfWorker;
    }

    function html2pdf(): Html2PdfWorker;
    export default html2pdf;
}
