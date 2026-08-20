import React, { useState } from 'react';
import {
  X,
  User as UserIcon,
  MapPin,
  Plus,
  Trash2,
  CheckCircle2,
  ShieldCheck,
  Heart,
  Save,
} from 'lucide-react';
import { User, UserAddress } from '../types';

interface UserProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
  user: User | null;
  onUpdateProfile: (updatedUser: Partial<User>) => Promise<void>;
}

const DIETARY_OPTIONS = [
  'Organic',
  'Vegan',
  'Gluten-Free',
  'Keto',
  'Non-GMO',
  'Dairy-Free',
  'Nut-Free',
];

export const UserProfileModal: React.FC<UserProfileModalProps> = ({
  isOpen,
  onClose,
  user,
  onUpdateProfile,
}) => {
  if (!isOpen || !user) return null;

  const [name, setName] = useState(user.name);
  const [phone, setPhone] = useState(user.phone || '');
  const [dietaryPrefs, setDietaryPrefs] = useState<string[]>(user.dietaryPreferences || []);
  const [addresses, setAddresses] = useState<UserAddress[]>(user.addresses || []);

  const [newStreet, setNewStreet] = useState('');
  const [newApt, setNewApt] = useState('');
  const [newCity, setNewCity] = useState('San Francisco');
  const [newState, setNewState] = useState('CA');
  const [newZip, setNewZip] = useState('94105');
  const [newLabel, setNewLabel] = useState('Home');
  const [showAddAddress, setShowAddAddress] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [savedSuccess, setSavedSuccess] = useState(false);

  const toggleDietary = (diet: string) => {
    if (dietaryPrefs.includes(diet)) {
      setDietaryPrefs(dietaryPrefs.filter((d) => d !== diet));
    } else {
      setDietaryPrefs([...dietaryPrefs, diet]);
    }
  };

  const handleAddAddress = () => {
    if (!newStreet.trim()) return;
    const newAddr: UserAddress = {
      id: `addr-${Date.now()}`,
      label: newLabel || 'Address',
      street: newStreet.trim(),
      aptSuite: newApt.trim(),
      city: newCity.trim(),
      state: newState.trim(),
      zip: newZip.trim(),
      isDefault: addresses.length === 0,
    };
    setAddresses([...addresses, newAddr]);
    setNewStreet('');
    setNewApt('');
    setShowAddAddress(false);
  };

  const handleSetDefaultAddress = (id: string) => {
    setAddresses(
      addresses.map((a) => ({
        ...a,
        isDefault: a.id === id,
      }))
    );
  };

  const handleDeleteAddress = (id: string) => {
    setAddresses(addresses.filter((a) => a.id !== id));
  };

  const handleSave = async () => {
    setIsSaving(true);
    try {
      await onUpdateProfile({
        name,
        phone,
        dietaryPreferences: dietaryPrefs,
        addresses,
      });
      setSavedSuccess(true);
      setTimeout(() => setSavedSuccess(false), 2500);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/65 backdrop-blur-xs overflow-y-auto animate-in fade-in duration-200">
      <div
        id="user-profile-modal-card"
        className="bg-white rounded-3xl max-w-2xl w-full my-6 shadow-2xl border border-slate-100 overflow-hidden relative flex flex-col max-h-[90vh]"
      >
        {/* Header */}
        <div className="p-5 border-b border-slate-100 bg-slate-50 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <img
              src={user.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80'}
              alt={user.name}
              className="w-10 h-10 rounded-full object-cover border border-slate-200"
            />
            <div>
              <h2 className="font-bold text-lg text-slate-900 leading-none">{user.name}</h2>
              <p className="text-xs text-slate-400 font-medium mt-1">{user.email} • Member since 2026</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-white border border-slate-200 text-slate-400 hover:text-slate-900 flex items-center justify-center transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-6 text-xs">
          {savedSuccess && (
            <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 font-bold flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              <span>Profile preferences updated successfully!</span>
            </div>
          )}

          {/* Contact Details */}
          <div className="space-y-3">
            <h3 className="font-bold text-sm text-slate-900 flex items-center gap-2">
              <UserIcon className="w-4 h-4 text-emerald-600" />
              <span>Customer Information</span>
            </h3>

            <div className="grid sm:grid-cols-2 gap-3">
              <div>
                <label className="block font-bold text-slate-700 mb-1">Full Name</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-full bg-slate-50 border border-slate-200 focus:bg-white focus:ring-1 focus:ring-emerald-500 focus:outline-none font-medium"
                />
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">Phone Number</label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+1 (555) 000-0000"
                  className="w-full px-3.5 py-2.5 rounded-full bg-slate-50 border border-slate-200 focus:bg-white focus:ring-1 focus:ring-emerald-500 focus:outline-none font-medium"
                />
              </div>
            </div>
          </div>

          {/* Dietary & Lifestyle Preferences */}
          <div className="space-y-3 pt-3 border-t border-slate-100">
            <h3 className="font-bold text-sm text-slate-900">
              Dietary & Health Preferences
            </h3>
            <p className="text-slate-400 text-[11px]">
              We customize your catalog recommendations and AI recipe suggestions based on these choices.
            </p>

            <div className="flex flex-wrap gap-2">
              {DIETARY_OPTIONS.map((diet) => {
                const isSelected = dietaryPrefs.includes(diet);
                return (
                  <button
                    key={diet}
                    type="button"
                    onClick={() => toggleDietary(diet)}
                    className={`px-3.5 py-1.5 rounded-full font-bold transition-all border cursor-pointer ${
                      isSelected
                        ? 'bg-emerald-500 text-white border-emerald-500 shadow-2xs'
                        : 'bg-slate-100 text-slate-600 border-slate-200 hover:bg-slate-200'
                    }`}
                  >
                    {diet}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Saved Delivery Addresses */}
          <div className="space-y-3 pt-3 border-t border-slate-100">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-sm text-slate-900 flex items-center gap-2">
                <MapPin className="w-4 h-4 text-emerald-600" />
                <span>Saved Delivery Addresses</span>
              </h3>
              <button
                type="button"
                onClick={() => setShowAddAddress(!showAddAddress)}
                className="text-xs text-emerald-600 font-bold hover:underline flex items-center gap-1 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" /> Add Address
              </button>
            </div>

            <div className="space-y-2.5">
              {(addresses || []).map((addr) => (
                <div
                  key={addr.id}
                  className={`p-3.5 rounded-2xl border flex items-center justify-between gap-3 ${
                    addr.isDefault
                      ? 'border-emerald-500 bg-emerald-50/40'
                      : 'border-slate-100 bg-white'
                  }`}
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-slate-900">{addr.label}</span>
                      {addr.isDefault && (
                        <span className="bg-emerald-500 text-white text-[9px] font-bold px-2 py-0.5 rounded-full">
                          DEFAULT
                        </span>
                      )}
                    </div>
                    <p className="text-slate-600 mt-0.5">
                      {addr.street} {addr.aptSuite && `(${addr.aptSuite})`}
                    </p>
                    <p className="text-[11px] text-slate-400">
                      {addr.city}, {addr.state} {addr.zip}
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    {!addr.isDefault && (
                      <button
                        onClick={() => handleSetDefaultAddress(addr.id)}
                        className="text-[11px] font-bold text-slate-500 hover:text-emerald-600 underline cursor-pointer"
                      >
                        Make Default
                      </button>
                    )}
                    {addresses.length > 1 && (
                      <button
                        onClick={() => handleDeleteAddress(addr.id)}
                        className="p-1.5 text-slate-400 hover:text-rose-600 rounded-full hover:bg-rose-50 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>

            {/* Add Address Subform */}
            {showAddAddress && (
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 space-y-3 text-xs">
                <h4 className="font-bold text-slate-900">Add New Delivery Location</h4>
                <div className="grid sm:grid-cols-2 gap-2.5">
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Label (e.g. Home, Office)</label>
                    <input
                      type="text"
                      value={newLabel}
                      onChange={(e) => setNewLabel(e.target.value)}
                      className="w-full px-3 py-1.5 bg-white border border-slate-200 rounded-full focus:outline-none focus:ring-1 focus:ring-emerald-500"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Street Address</label>
                    <input
                      type="text"
                      placeholder="123 Main St"
                      value={newStreet}
                      onChange={(e) => setNewStreet(e.target.value)}
                      className="w-full px-3 py-1.5 bg-white border border-slate-200 rounded-full focus:outline-none focus:ring-1 focus:ring-emerald-500"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Apt / Suite</label>
                    <input
                      type="text"
                      placeholder="Apt 4"
                      value={newApt}
                      onChange={(e) => setNewApt(e.target.value)}
                      className="w-full px-3 py-1.5 bg-white border border-slate-200 rounded-full focus:outline-none focus:ring-1 focus:ring-emerald-500"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Zip</label>
                    <input
                      type="text"
                      value={newZip}
                      onChange={(e) => setNewZip(e.target.value)}
                      className="w-full px-3 py-1.5 bg-white border border-slate-200 rounded-full focus:outline-none focus:ring-1 focus:ring-emerald-500"
                    />
                  </div>
                </div>
                <div className="flex gap-2 justify-end">
                  <button
                    type="button"
                    onClick={() => setShowAddAddress(false)}
                    className="px-3.5 py-1.5 rounded-full border border-slate-200 text-slate-600 font-bold cursor-pointer hover:bg-slate-100"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={handleAddAddress}
                    className="px-4 py-1.5 rounded-full bg-emerald-500 hover:bg-emerald-600 text-white font-bold cursor-pointer"
                  >
                    Save Address
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Footer save CTA */}
        <div className="p-4 border-t border-slate-100 bg-slate-50 flex items-center justify-between">
          <span className="text-slate-400 text-[11px]">Changes sync automatically across devices.</span>
          <button
            onClick={handleSave}
            disabled={isSaving}
            className="px-5 py-2.5 rounded-full bg-emerald-500 hover:bg-emerald-600 text-white font-bold text-xs shadow-xs transition-colors flex items-center gap-1.5 cursor-pointer"
          >
            <Save className="w-4 h-4" />
            <span>{isSaving ? 'Saving...' : 'Save Profile Changes'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
