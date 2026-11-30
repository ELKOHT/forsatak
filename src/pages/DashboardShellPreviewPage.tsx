import React from 'react';
import { ShieldCheck } from 'lucide-react';
import { Link } from 'react-router-dom';
import { AthletePreviewCard } from '../components/domain/AthletePreviewCard';
import { SkillRadarChart } from '../components/domain/SkillRadarChart';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Card, CardContent, CardHeader } from '../components/ui/Card';
import { useAppState } from '../context/AppStateContext';
import { useI18n } from '../context/I18nContext';

export const DashboardShellPreviewPage: React.FC = () => {
  const { t, pick } = useI18n();
  const { activeRole, athletes } = useAppState();
  const sampleAthlete = athletes[0];

  return (
    <div className="space-y-5">
      <Card elevated className="border-[#047857]/25 bg-[#047857]/[0.03]">
        <CardContent className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div className="space-y-1 text-start">
            <Badge tone="emerald" icon={<ShieldCheck className="h-3.5 w-3.5" />}>
              {t.roles[activeRole]}
            </Badge>
            <p className="text-sm leading-relaxed text-[#0F172A]">
              {t.dashboardShell.shellNoticeBody}
            </p>
          </div>
          <Link to="/" className="shrink-0">
            <Button variant="primary" size="sm">
              {t.dashboardShell.backToShowcase}
            </Button>
          </Link>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <AthletePreviewCard athlete={sampleAthlete} showPrivacyAudit />
        </div>
        <Card elevated className="lg:col-span-5">
          <CardHeader>
            <h2 className="font-heading text-base font-bold text-[#0F172A]">
              {t.showcase.radarTitle}
            </h2>
          </CardHeader>
          <CardContent className="flex justify-center">
            <SkillRadarChart
              skills={sampleAthlete.skills}
              primaryLabel={pick(sampleAthlete.position)}
            />
          </CardContent>
        </Card>
      </div>
    </div>
  );
};
