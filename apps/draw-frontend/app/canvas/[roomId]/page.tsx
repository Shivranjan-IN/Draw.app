import { RoomCanvas } from "@/components/RoomCanvas";

export const dynamic = "force-dynamic";

export default async function CanvasPage({
    params,
}: {
    params: Promise<{ roomId: string }>;
}) {
    const { roomId } = await params;
    return <RoomCanvas roomId={roomId} />;
}