import { TextOverlaySettings, PrintZone } from "./designer";

export interface OrderPayload {
    shirtColor: string;
    shirtSize: string;
    printZone: PrintZone;
    imageDataUri: string | null;
    textOverlay: TextOverlaySettings;
    userEmail: string;
}

export interface OrderRecord {
    order_id: string;
    created_at: string;
    status: string;
    tshirt_color: string;
    tshirt_size: string;
    print_zone: string;
    image_url: string | null;
    text_overlay: TextOverlaySettings | null;
    user_email: string;
    vendor_notified_at: string | null;
}

export interface OrderResponse {
    order_id: string;
    status: string;
}
