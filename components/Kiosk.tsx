import React, { useState, useEffect } from 'react';
import { useStore } from '../hooks/useStore';
import { QrCode, Search, CheckCircle, LogOut, User, X } from 'lucide-react';
import { Member, Session } from '../types';
import { Html5QrcodeScanner } from 'html5-qrcode';

const Kiosk = ({ onExit }: { onExit: () => void }) => {
  const { state, addSession, t } = useStore();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedMember, setSelectedMember] = useState<Member | null>(null);
  const [confirmationMsg, setConfirmationMsg] = useState('');
  const [isScanning, setIsScanning] = useState(false);

  // Auto-clear confirmation
  useEffect(() => {
    if (confirmationMsg) {
      const timer = setTimeout(() => {
        setConfirmationMsg('');
        setSelectedMember(null);
        setSearchTerm('');
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [confirmationMsg]);

  useEffect(() => {
    let scanner: Html5QrcodeScanner | null = null;

    if (isScanning) {
      scanner = new Html5QrcodeScanner(
        'reader',
        { fps: 10, qrbox: { width: 250, height: 250 } },
        /* verbose= */ false
      );

      scanner.render(
        (decodedText) => {
          // Success callback
          const member = state.members.find((m) => m.id === decodedText);
          if (member) {
            setSelectedMember(member);
            handleCheckIn(member.id);
            setIsScanning(false);
            scanner?.clear();
          } else {
            // Handle invalid QR code (optional: show error toast)
            console.warn('Member not found for ID:', decodedText);
          }
        },
        (error) => {
          // Error callback (ignore for now as it triggers on every frame without QR)
        }
      );
    }

    return () => {
      if (scanner) {
        scanner.clear().catch((error) => console.error('Failed to clear scanner', error));
      }
    };
  }, [isScanning, state.members]);

  const handleCheckIn = async (memberId: string) => {
    const today = new Date().toISOString().split('T')[0];

    // Check if session exists for today, else create one (Simplified logic for Kiosk)
    // Ideally, the teacher opens a session, and kiosk adds to it.
    // For this MVP, we create a generic "Kiosk Check-in" session for today if not exists, or add to it.
    // BUT, reusing `addSession` might be heavy. Let's just create a session entry for this user.

    // Better approach: Just find today's session (assuming one exists) or create a placeholder.
    // Let's create a specific session type "Kiosk Entry"

    const session: Omit<Session, 'id'> = {
      date: today,
      type: 'Kiosk Check-in',
      attendeeIds: [memberId],
      duration: state.settings.sessionDuration,
      taughtTechniqueIds: []
    };

    await addSession(session);
    setConfirmationMsg(t('checkInSuccess'));
  };

  const filteredMembers = state.members.filter(
    (m) => m.status === 'Active' && m.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col">
      {/* Kiosk Header */}
      <div className="p-6 flex justify-between items-center border-b border-border">
        <div>
          <h1 className="text-3xl font-bold">
            {t('kioskWelcome')} {state.settings.clubName}
          </h1>
          <p className="text-slate-400 mt-1">{t('kioskSubtitle')}</p>
        </div>
        <button
          onClick={onExit}
          title={t('logout')}
          className="bg-muted hover:bg-muted/80 p-3 rounded-full text-muted-foreground transition-colors"
        >
          <LogOut size={24} />
        </button>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col items-center justify-center p-8 max-w-4xl mx-auto w-full">
        {confirmationMsg ? (
          <div className="text-center animate-in zoom-in duration-300">
            <div className="w-32 h-32 bg-green-500 rounded-full flex items-center justify-center mx-auto mb-6 shadow-lg shadow-green-500/50">
              <CheckCircle size={64} className="text-white" />
            </div>
            <h2 className="text-4xl font-bold text-foreground mb-2">{confirmationMsg}</h2>
            <p className="text-xl text-muted-foreground">Have a good training, {selectedMember?.name}!</p>
          </div>
        ) : (
          <div className="w-full space-y-8">
            {/* Search Box */}
            <div className="relative">
              <Search className="absolute left-6 top-6 text-muted-foreground" size={32} />
              <input
                type="text"
                autoFocus
                placeholder={t('orSearchName')}
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-20 pr-6 py-6 bg-card border-2 border-border rounded-2xl text-2xl focus:outline-none focus:border-primary focus:ring-4 focus:ring-primary/20 placeholder-muted-foreground transition-all text-foreground"
              />
              <div className="absolute right-4 top-4">
                <button
                  onClick={() => setIsScanning(true)}
                  className="bg-primary hover:bg-primary/90 text-primary-foreground px-6 py-3 rounded-xl font-bold flex items-center gap-2 transition-colors shadow-lg shadow-primary/30"
                >
                  <QrCode size={24} />
                  <span>{t('scanQR')}</span>
                </button>
              </div>
            </div>

            {/* Scanner Modal */}
            {isScanning && (
              <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/80 backdrop-blur-sm">
                <div className="bg-card rounded-2xl p-6 w-full max-w-md relative shadow-2xl">
                  <button
                    onClick={() => setIsScanning(false)}
                    className="absolute top-4 right-4 text-muted-foreground hover:text-foreground p-2 rounded-full hover:bg-muted"
                  >
                    <X size={24} />
                  </button>
                  <h3 className="text-xl font-bold mb-4 text-center text-foreground">{t('scanQR')}</h3>
                  <div id="reader" className="overflow-hidden rounded-lg"></div>
                  <p className="text-center text-sm text-muted-foreground mt-4">
                    Position the QR code within the frame
                  </p>
                </div>
              </div>
            )}

            {/* Results Grid */}
            {searchTerm.length > 1 && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 animate-in fade-in slide-in-from-bottom-4">
                {filteredMembers.map((member) => (
                  <button
                    key={member.id}
                    onClick={() => {
                      setSelectedMember(member);
                      handleCheckIn(member.id);
                    }}
                    className="bg-card hover:bg-muted border border-border hover:border-primary p-4 rounded-xl flex items-center space-x-4 transition-all group text-left"
                  >
                    <img
                      src={member.avatar}
                      className="w-16 h-16 rounded-full border-2 border-border group-hover:border-primary"
                    />
                    <div>
                      <h3 className="text-xl font-bold group-hover:text-primary text-foreground">
                        {member.name}
                      </h3>
                      <p className="text-muted-foreground">
                        {member.grade} • {member.section}
                      </p>
                    </div>
                  </button>
                ))}
                {filteredMembers.length === 0 && (
                  <div className="col-span-2 text-center py-8 text-muted-foreground text-lg">
                    No members found matching &quot;{searchTerm}&quot;
                  </div>
                )}
              </div>
            )}

            {/* Default State hints */}
            {!searchTerm && (
              <div className="grid grid-cols-2 gap-8 mt-12 opacity-50">
                <div className="flex flex-col items-center justify-center border-2 border-dashed border-border rounded-2xl p-12">
                  <QrCode size={48} className="mb-4 text-muted-foreground" />
                  <span className="text-xl font-medium text-foreground">{t('scanBadge')}</span>
                </div>
                <div className="flex flex-col items-center justify-center border-2 border-dashed border-border rounded-2xl p-12">
                  <User size={48} className="mb-4 text-muted-foreground" />
                  <span className="text-xl font-medium text-foreground">{t('typeName')}</span>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default Kiosk;
