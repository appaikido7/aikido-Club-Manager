import React, { useState } from 'react';
import { useStore } from '../hooks/useStore';
import { Search, Plus, Trash2, User, Shield } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { inventorySchema, InventoryFormValues } from '../lib/validation';
import { toast } from 'sonner';

const Inventory = () => {
  const { state, addInventoryItem, deleteInventoryItem, t, isAdmin, isCoach } = useStore();
  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const canManageInventory = isAdmin || isCoach;

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset
  } = useForm<InventoryFormValues>({
    resolver: zodResolver(inventorySchema),
    defaultValues: {
      name: '',
      type: 'Jo',
      condition: 'New'
    }
  });

  const filteredInventory = state.inventory.filter(
    (item) =>
      item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.type.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const onSubmit = async (data: InventoryFormValues) => {
    const result = await addInventoryItem({
      name: data.name,
      type: data.type as 'Jo' | 'Bokken' | 'Tanto' | 'Hakama' | 'Other',
      condition: data.condition as 'New' | 'Good' | 'Worn' | 'Broken',
      purchaseDate: new Date().toISOString().split('T')[0],
      assignedToMemberId: null
    });

    if (result.success) {
      toast.success(t('itemAddedSuccess') || 'Item added successfully');
      reset();
      setIsModalOpen(false);
    } else {
      toast.error(t('genericError') || 'Failed to add item');
    }
  };

  const getAssigneeName = (id?: string | null) => {
    if (!id) return null;
    return state.members.find((m) => m.id === id)?.name || 'Unknown Member';
  };

  const getConditionLabel = (condition: string) => {
    switch (condition) {
      case 'New':
        return t('new');
      case 'Good':
        return t('good');
      case 'Worn':
        return t('worn');
      case 'Broken':
        return t('broken');
      default:
        return condition;
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold text-foreground">{t('inventoryTitle')}</h2>
          <p className="text-sm text-muted-foreground">{t('inventorySubtitle')}</p>
        </div>
        {canManageInventory && (
          <button
            onClick={() => setIsModalOpen(true)}
            className="bg-primary hover:bg-primary/90 text-primary-foreground px-4 py-2 rounded-lg text-sm font-medium flex items-center space-x-2 transition-colors"
          >
            <Plus size={16} />
            <span>{t('addItem')}</span>
          </button>
        )}
      </div>

      <div className="bg-card p-3 rounded-lg border border-border flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-2.5 text-muted-foreground" size={18} />
          <input
            type="text"
            placeholder={t('search')}
            className="w-full pl-10 pr-4 py-2 bg-muted/50 border border-border rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary text-foreground"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredInventory.map((item) => (
          <div
            key={item.id}
            className="bg-card p-4 rounded-xl border border-border shadow-sm hover:border-primary/50 transition-colors"
          >
            <div className="flex justify-between items-start">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-primary/10 text-primary rounded-lg flex items-center justify-center">
                  <Shield size={20} />
                </div>
                <div>
                  <h4 className="font-bold text-foreground">{item.name}</h4>
                  <p className="text-xs text-muted-foreground">
                    {item.type} • {item.purchaseDate}
                  </p>
                </div>
              </div>
              {canManageInventory && (
                <button
                  onClick={() => deleteInventoryItem(item.id)}
                  className="text-muted-foreground hover:text-destructive transition-colors"
                >
                  <Trash2 size={16} />
                </button>
              )}
            </div>

            <div className="mt-4 pt-4 border-t border-border flex justify-between items-center text-sm">
              <span
                className={`px-2 py-0.5 rounded text-xs font-medium border ${
                  item.condition === 'New'
                    ? 'bg-green-50 text-green-700 border-green-200 dark:bg-green-900/20 dark:text-green-400 dark:border-green-800'
                    : item.condition === 'Worn'
                      ? 'bg-orange-50 text-orange-700 border-orange-200 dark:bg-orange-900/20 dark:text-orange-400 dark:border-orange-800'
                      : 'bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-900/20 dark:text-blue-400 dark:border-blue-800'
                }`}
              >
                {getConditionLabel(item.condition)}
              </span>

              <div className="flex items-center text-muted-foreground text-xs">
                <User size={12} className="mr-1" />
                {getAssigneeName(item.assignedToMemberId) || t('inStock')}
              </div>
            </div>
          </div>
        ))}
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6">
          <div
            className="absolute inset-0 bg-background/80 backdrop-blur-sm"
            onClick={() => setIsModalOpen(false)}
          />
          <div className="relative w-full max-w-md bg-card rounded-xl shadow-2xl p-6 animate-in zoom-in-95 duration-200 border border-border">
            <h3 className="text-lg font-bold text-foreground mb-4">{t('addItem')}</h3>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-muted-foreground uppercase mb-1">
                  {t('itemName')}
                </label>
                <input
                  type="text"
                  {...register('name')}
                  className={`w-full px-3 py-2 border rounded-lg bg-background border-border text-foreground ${errors.name ? 'border-destructive' : ''}`}
                />
                {errors.name && <p className="text-red-500 text-xs mt-1">{errors.name.message}</p>}
              </div>
              <div>
                <label className="block text-xs font-semibold text-muted-foreground uppercase mb-1">
                  {t('type')}
                </label>
                <select
                  {...register('type')}
                  className="w-full px-3 py-2 border rounded-lg bg-background border-border text-foreground"
                >
                  <option>Jo</option>
                  <option>Bokken</option>
                  <option>Tanto</option>
                  <option>Hakama</option>
                  <option>Other</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-muted-foreground uppercase mb-1">
                  {t('condition')}
                </label>
                <select
                  {...register('condition')}
                  className="w-full px-3 py-2 border rounded-lg bg-background border-border text-foreground"
                >
                  <option value="New">{t('new')}</option>
                  <option value="Good">{t('good')}</option>
                  <option value="Worn">{t('worn')}</option>
                  <option value="Broken">{t('broken')}</option>
                </select>
              </div>
              <div className="flex justify-end pt-4">
                <button
                  type="submit"
                  className="bg-primary text-primary-foreground px-4 py-2 rounded-lg text-sm hover:bg-primary/90"
                >
                  {t('addItem')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Inventory;
