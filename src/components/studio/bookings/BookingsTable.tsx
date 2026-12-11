import { Link } from "@/i18n/routing";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

interface BookingRow {
  id?: string;
  initials: string;
  name: string;
  phone: string;
  space: string;
  service: string;
  date: string;
  time: string;
  avatarBg: string;
}

interface BookingsTableProps {
  bookings: BookingRow[];
}

export function BookingsTable({ bookings }: BookingsTableProps) {
  return (
    <Card className="bg-studio-surface-container rounded-xl border border-studio-outline-variant overflow-hidden">
      <div className="px-6 py-4 border-b border-studio-outline-variant/50 flex items-center justify-between">
        <h2 className="font-studio-title-lg text-studio-title-lg text-studio-on-surface font-semibold flex items-center gap-2">
          <span className="material-symbols-outlined text-studio-status-pending text-[20px]">hourglass_empty</span>
          بانتظار الرد
          <Badge variant="outline" className="bg-studio-status-pending-bg text-studio-status-pending font-studio-label-md text-studio-label-md px-2 py-0.5 rounded-full border border-studio-status-pending/30 text-xs">
            {bookings.length}
          </Badge>
        </h2>
        <Button variant="link" className="font-studio-label-md text-studio-label-md text-studio-primary hover:text-studio-primary-fixed transition-colors h-auto p-0">
          عرض الكل
        </Button>
      </div>

      <div className="overflow-x-auto">
        <Table className="w-full text-right border-0">
          <TableHeader className="bg-studio-surface-container-low">
            <TableRow className="border-b border-studio-outline-variant/40 hover:bg-transparent">
              <TableHead className="px-5 py-3 font-studio-label-md text-studio-label-md text-studio-on-surface-variant font-medium text-right">العميل</TableHead>
              <TableHead className="px-5 py-3 font-studio-label-md text-studio-label-md text-studio-on-surface-variant font-medium hidden lg:table-cell text-right">المساحة / الخدمة</TableHead>
              <TableHead className="px-5 py-3 font-studio-label-md text-studio-label-md text-studio-on-surface-variant font-medium hidden md:table-cell text-right">التاريخ والوقت</TableHead>
              <TableHead className="px-5 py-3 font-studio-label-md text-studio-label-md text-studio-on-surface-variant font-medium text-center">الحالة</TableHead>
              <TableHead className="px-5 py-3 font-studio-label-md text-studio-label-md text-studio-on-surface-variant font-medium text-right">إجراء</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {bookings.map((row, i) => (
              <TableRow key={i} className="hover:bg-studio-surface-container-high/50 transition-colors group border-b border-studio-outline-variant/30">
                <TableCell className="px-5 py-4">
                  <div className="flex items-center gap-3">
                    <div className={`w-9 h-9 rounded-full flex items-center justify-center font-bold text-sm shrink-0 ${row.avatarBg}`}>
                      {row.initials}
                    </div>
                    <div>
                      <div className="font-studio-body-md text-studio-body-md text-studio-on-surface font-medium">{row.name}</div>
                      <div className="font-studio-label-md text-studio-label-md text-studio-on-surface-variant" dir="ltr">{row.phone}</div>
                    </div>
                  </div>
                </TableCell>
                <TableCell className="px-5 py-4 hidden lg:table-cell">
                  <div className="font-studio-body-md text-studio-body-md text-studio-on-surface">{row.space}</div>
                  <div className="font-studio-label-md text-studio-label-md text-studio-on-surface-variant">{row.service}</div>
                </TableCell>
                <TableCell className="px-5 py-4 hidden md:table-cell">
                  <div className="font-studio-body-md text-studio-body-md text-studio-on-surface">{row.date}</div>
                  <div dir="rtl" className="font-studio-label-md text-studio-label-md text-studio-on-surface-variant">{row.time}</div>
                </TableCell>
                <TableCell className="px-5 py-4 text-center">
                  <Badge variant="outline" className="inline-flex items-center px-2.5 py-1 rounded-full bg-studio-status-pending-bg text-studio-status-pending border border-studio-status-pending/30 font-studio-label-md text-studio-label-md">
                    معلّق
                  </Badge>
                </TableCell>
                <TableCell className="px-5 py-4">
                  <Link href="/bookings" className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-studio-surface-container-high border border-studio-outline-variant text-studio-primary hover:bg-studio-primary hover:text-studio-on-primary hover:border-studio-primary transition-all font-studio-label-md text-studio-label-md font-medium">
                    عرض
                    <span className="material-symbols-outlined text-[16px]">chevron_left</span>
                  </Link>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </Card>
  );
}
