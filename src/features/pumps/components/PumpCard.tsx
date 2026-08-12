import Image from "next/image";
import Link from "next/link";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

import { Fuel, MapPin, ShieldCheck, Star } from "lucide-react";

import type { PumpCardData } from "../types/pump-card";

interface PumpCardProps {
  pump: PumpCardData;
}

export function PumpCard({ pump }: PumpCardProps) {
  return (
    <Link href={`/pumps/${pump.slug}`}>
      <Card className="cursor-pointer transition-all hover:-translate-y-1 hover:shadow-lg">
        <CardHeader>
          <div className="flex items-start gap-3">
            {pump.coverPhoto ? (
              <Image
                src={pump.coverPhoto}
                alt={pump.name}
                width={56}
                height={56}
                className="h-14 w-14 rounded-lg object-cover"
              />
            ) : (
              <div className="flex h-14 w-14 items-center justify-center rounded-lg bg-muted">
                <Fuel className="h-6 w-6 text-muted-foreground" />
              </div>
            )}

            <div className="flex-1">
              <CardTitle>{pump.name}</CardTitle>

              <CardDescription className="mt-1 flex items-center gap-1">
                <MapPin className="h-3.5 w-3.5" />
                {pump.address}
              </CardDescription>
            </div>

            <CardAction>
              <Button variant="ghost" size="icon">
                <Star className="h-4 w-4" />
              </Button>
            </CardAction>
          </div>
        </CardHeader>

        <CardContent>
          {pump.isVerified && (
            <div className="flex items-center gap-2 text-sm text-green-600">
              <ShieldCheck className="h-4 w-4" />
              Verified Pump
            </div>
          )}
        </CardContent>

        <CardFooter>
          <span className="text-xs text-muted-foreground">View details →</span>
        </CardFooter>
      </Card>
    </Link>
  );
}
