'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { ChoiceButton } from '@/components/ui/choice-group';
import { Drawer, DrawerFoot } from '@/components/ui/drawer';
import { WhatsAppIcon } from '@/components/ui/whatsapp-icon';
import { useGetLab } from '@/features/labs/get-lab/use-get-lab';
import { whatsAppLink } from '@/lib/whatsapp-link';
import { OFFER_KEYS, OFFERS, toLabMessage, type Offer } from './lab-message-drawer.formatter';

/** A ready message that introduces the lab. WhatsApp opens with it; the person presses send there. */
export function LabMessageDrawer({ doctorName, phone, onClose }: { doctorName: string; phone: string; onClose: () => void }) {
  const { data: lab } = useGetLab();
  const [chosen, setChosen] = useState<Offer[]>(['ON_TIME']);
  const message = toLabMessage(doctorName, chosen, lab);
  const toggle = (offer: Offer) => setChosen(chosen.includes(offer) ? chosen.filter((other) => other !== offer) : [...chosen, offer]);

  return (
    <Drawer isOpen onClose={onClose} title={`Message to ${doctorName}`} description="Choose what to tell them. Choose only what your lab really does." isFullOnPhone>
      <div className="space-y-5 pt-1">
        <div role="group" aria-label="What to tell them" className="flex flex-wrap gap-2">
          {OFFER_KEYS.map((offer) => (
            <ChoiceButton key={offer} isChosen={chosen.includes(offer)} onClick={() => toggle(offer)}>
              {OFFERS[offer].label}
            </ChoiceButton>
          ))}
        </div>
        <p className="rounded-[14px] bg-[#e7f5e9] px-4 py-3.5 text-base wrap-anywhere">{message}</p>
        <DrawerFoot>
          <Button asChild className="w-full">
            <a href={whatsAppLink(phone, message)} target="_blank" rel="noopener noreferrer" onClick={onClose}>
              <WhatsAppIcon className="size-4.5" />
              Open WhatsApp
            </a>
          </Button>
        </DrawerFoot>
      </div>
    </Drawer>
  );
}
