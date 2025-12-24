'use client';

import React from 'react';
import { Card, CardContent, CardFooter, CardHeader } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  Building2, 
  Mail, 
  Phone, 
  MapPin, 
  Globe, 
  Edit, 
  Trash2, 
  CheckCircle, 
  XCircle,
  Calendar
} from 'lucide-react';
import type { Organization } from '@/redux/apis/organizationApi';

interface OrganizationCardProps {
  organization: Organization;
  onEdit: (organization: Organization) => void;
  onDelete: (organization: Organization) => void;
}

export default function OrganizationCard({ organization, onEdit, onDelete }: OrganizationCardProps) {
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  return (
    <Card className="group hover:shadow-lg transition-all duration-300 border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800">
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3 flex-1 min-w-0">
            <div className={`w-12 h-12 rounded-lg flex items-center justify-center shrink-0 ${
              organization.is_active 
                ? 'bg-green-100 dark:bg-green-900' 
                : 'bg-gray-100 dark:bg-gray-700'
            }`}>
              <Building2 className={`h-6 w-6 ${
                organization.is_active 
                  ? 'text-green-600 dark:text-green-400' 
                  : 'text-gray-400 dark:text-gray-500'
              }`} />
            </div>
            <div className="flex-1 min-w-0">
              <h3 className="font-semibold text-lg text-gray-900 dark:text-gray-100 truncate">
                {organization.name}
              </h3>
              <div className="flex items-center gap-2 mt-1">
                <Badge 
                  variant={organization.is_active ? "default" : "secondary"}
                  className="text-xs"
                >
                  {organization.is_active ? (
                    <>
                      <CheckCircle className="h-3 w-3 mr-1" />
                      Active
                    </>
                  ) : (
                    <>
                      <XCircle className="h-3 w-3 mr-1" />
                      Inactive
                    </>
                  )}
                </Badge>
              </div>
            </div>
          </div>
        </div>
      </CardHeader>

      <CardContent className="space-y-3">
        {organization.description && (
          <p className="text-sm text-gray-600 dark:text-gray-400 line-clamp-2">
            {organization.description}
          </p>
        )}

        <div className="space-y-2">
          {organization.contact_email && (
            <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
              <Mail className="h-4 w-4 text-gray-400 shrink-0" />
              <span className="truncate">{organization.contact_email}</span>
            </div>
          )}

          {organization.contact_phone && (
            <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
              <Phone className="h-4 w-4 text-gray-400 shrink-0" />
              <span className="truncate">{organization.contact_phone}</span>
            </div>
          )}

          {organization.address && (
            <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
              <MapPin className="h-4 w-4 text-gray-400 shrink-0" />
              <span className="truncate">{organization.address}</span>
            </div>
          )}

          {organization.website && (
            <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
              <Globe className="h-4 w-4 text-gray-400 shrink-0" />
              <a 
                href={organization.website} 
                target="_blank" 
                rel="noopener noreferrer"
                className="truncate hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
              >
                {organization.website}
              </a>
            </div>
          )}
        </div>

        <div className="pt-3 border-t border-gray-200 dark:border-gray-700">
          <div className="flex items-center gap-2 text-xs text-gray-500 dark:text-gray-400">
            <Calendar className="h-3 w-3" />
            <span>Created: {formatDate(organization.created_at)}</span>
          </div>
        </div>
      </CardContent>

      <CardFooter className="pt-4 border-t border-gray-200 dark:border-gray-700 flex gap-2">
        <Button
          variant="outline"
          size="sm"
          onClick={() => onEdit(organization)}
          className="flex-1"
        >
          <Edit className="h-4 w-4 mr-2" />
          Edit
        </Button>
        <Button
          variant="outline"
          size="sm"
          onClick={() => onDelete(organization)}
          className="flex-1 text-red-600 hover:text-red-700 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-950"
        >
          <Trash2 className="h-4 w-4 mr-2" />
          Delete
        </Button>
      </CardFooter>
    </Card>
  );
}
