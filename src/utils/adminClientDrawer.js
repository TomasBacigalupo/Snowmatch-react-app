import { formatAdminBookingResortLabel } from './adminBookingResortOptions';
import { formatStudentLevelLabel } from './studentLevel';

const STUDENT_GOAL_FALLBACKS = {
  FIND_INSTRUCTORS: 'Encontrar instructores',
  TRACK_SKIING: 'Registrar el ski',
  IMPROVE_TECHNIQUE: 'Mejorar la técnica',
  RECEIVE_FEEDBACK: 'Recibir feedback',
  PLAN_TRIP: 'Planificar el viaje',
};

const HOW_TO_LEARN_FALLBACKS = {
  IN_PERSON_WITH_TEACHER: 'Con profesor presencial',
  VIDEO_FEEDBACK: 'Videos y feedback',
  AI_CHALLENGES: 'IA y challenges',
};

const GENDER_FALLBACKS = {
  M: 'Masculino',
  F: 'Femenino',
};

const SIGNUP_SOURCE_FALLBACKS = {
  google: 'Google',
  apple: 'Apple',
  admin: 'Admin',
  password: 'Email',
};

export function drawerText(value) {
  if (value == null) return '';
  if (typeof value === 'boolean') return value ? 'true' : 'false';
  return String(value).trim();
}

export function drawerList(value) {
  if (value == null || value === '') return [];
  const raw = Array.isArray(value) ? value : [value];
  return [
    ...new Set(
      raw
        .map((item) => {
          if (item == null) return '';
          if (typeof item === 'string' || typeof item === 'number') return String(item).trim();
          return String(item.value || item.name || item.label || '').trim();
        })
        .filter(Boolean)
    ),
  ];
}

export function formatDrawerDate(value) {
  if (!value) return '';
  const raw = String(value).trim();
  const isoDay = raw.match(/^(\d{4}-\d{2}-\d{2})/);
  if (isoDay && raw.length <= 10) {
    const [year, month, day] = isoDay[1].split('-');
    return `${day}/${month}/${year}`;
  }
  const date = new Date(raw);
  if (Number.isNaN(date.getTime())) return raw;
  return date.toLocaleDateString('es-AR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });
}

export function formatDrawerDateTime(value) {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return String(value);
  return date.toLocaleString('es-AR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function translateOrFallback(translate, key, fallback) {
  if (typeof translate === 'function' && key) {
    const translated = translate(key);
    if (translated && translated !== key) return translated;
  }
  return fallback;
}

export function formatStudentGoalLabel(goal, translate) {
  if (!goal) return '';
  return translateOrFallback(
    translate,
    `studentStepper.goalStep.options.${goal}.label`,
    STUDENT_GOAL_FALLBACKS[goal] || String(goal)
  );
}

export function formatHowToLearnLabel(value, translate) {
  if (!value) return '';
  return translateOrFallback(
    translate,
    `adminClients.drawer.howToLearn.${value}`,
    HOW_TO_LEARN_FALLBACKS[value] || String(value)
  );
}

export function formatGenderLabel(value, translate) {
  if (!value) return '';
  const key = String(value).trim().toUpperCase();
  return translateOrFallback(translate, `adminClients.drawer.gender.${key}`, GENDER_FALLBACKS[key] || key);
}

export function formatSignupSourceLabel(value, translate) {
  if (!value) return '';
  const key = String(value).trim().toLowerCase();
  return translateOrFallback(
    translate,
    `adminClients.summary.source.${key}`,
    SIGNUP_SOURCE_FALLBACKS[key] || String(value)
  );
}

export function formatYesNo(value, translate) {
  if (value == null || value === '') return '';
  const yes = translateOrFallback(translate, 'adminClients.drawer.yes', 'Sí');
  const no = translateOrFallback(translate, 'adminClients.drawer.no', 'No');
  return value === true || value === 'true' || value === 1 || value === '1' ? yes : no;
}

export function mergeClientDrawerProfile(client, profile) {
  return { ...(client || {}), ...(profile || {}) };
}

export function clientDrawerDisplayName(profile) {
  const name = `${profile?.name || ''} ${profile?.lastname || ''}`.trim();
  return name || profile?.email || 'Cliente';
}

export function clientDrawerResorts(profile, translate) {
  return drawerList(profile?.resortsEnum?.length ? profile.resortsEnum : profile?.resorts).map((resort) =>
    formatAdminBookingResortLabel(resort, translate)
  );
}

export function clientDrawerPhone(profile) {
  return [profile?.countryCode, profile?.cellphone].filter(Boolean).join(' ').trim();
}

/** Fields the clients drawer always lists, including blanks. */
export function buildClientDrawerSections(profile, translate) {
  const t = (key, fallback) => translateOrFallback(translate, key, fallback);
  const resorts = clientDrawerResorts(profile, translate);
  const sports = drawerList(profile?.sports?.length ? profile.sports : profile?.disciplines);
  const languages = drawerList(profile?.languages?.length ? profile.languages : profile?.speaks);

  return [
    {
      id: 'identity',
      title: t('adminClients.drawer.identity', 'Identidad'),
      fields: [
        { id: 'id', label: t('adminClients.table.id', 'Id'), value: drawerText(profile?.id) },
        { id: 'name', label: t('adminClients.table.name', 'Nombre'), value: drawerText(profile?.name) },
        { id: 'lastname', label: t('adminClients.drawer.lastname', 'Apellido'), value: drawerText(profile?.lastname) },
        { id: 'birth', label: t('adminClients.drawer.birth', 'Nacimiento'), value: formatDrawerDate(profile?.birth) },
        { id: 'gender', label: t('adminClients.drawer.genderLabel', 'Género'), value: formatGenderLabel(profile?.gender, translate) },
        { id: 'dni', label: t('adminClients.drawer.dni', 'DNI'), value: drawerText(profile?.dni) },
        { id: 'country', label: t('adminClients.drawer.country', 'País'), value: drawerText(profile?.country) },
      ],
    },
    {
      id: 'contact',
      title: t('adminClients.drawer.contact', 'Contacto'),
      fields: [
        { id: 'email', label: t('adminClients.table.email', 'Email'), value: drawerText(profile?.email) },
        { id: 'phone', label: t('adminClients.table.phone', 'Teléfono'), value: clientDrawerPhone(profile) },
        {
          id: 'emailVerified',
          label: t('adminClients.drawer.emailVerified', 'Email verificado'),
          value: formatYesNo(profile?.emailVerified, translate),
        },
        {
          id: 'cellphoneVerified',
          label: t('adminClients.drawer.phoneVerified', 'Teléfono verificado'),
          value: formatYesNo(profile?.cellphoneVerified, translate),
        },
      ],
    },
    {
      id: 'ski',
      title: t('adminClients.drawer.skiProfile', 'Perfil de ski'),
      fields: [
        {
          id: 'studentLevel',
          label: t('adminClients.table.level', 'Nivel'),
          value: formatStudentLevelLabel(profile?.studentLevel, translate) || '',
        },
        {
          id: 'studentGoal',
          label: t('adminClients.drawer.studentGoal', 'Objetivo'),
          value: formatStudentGoalLabel(profile?.studentGoal, translate),
        },
        {
          id: 'howToLearn',
          label: t('adminClients.drawer.howToLearnLabel', 'Cómo quiere aprender'),
          value: formatHowToLearnLabel(profile?.howToLearn, translate),
        },
        { id: 'sports', label: t('adminClients.drawer.sports', 'Deportes'), value: sports.join(', ') },
        { id: 'resorts', label: t('adminClients.drawer.resorts', 'Montañas'), value: resorts.join(', ') },
        { id: 'languages', label: t('adminClients.drawer.languages', 'Idiomas'), value: languages.join(', ') },
        {
          id: 'description',
          label: t('adminClients.drawer.description', 'Descripción'),
          value: drawerText(profile?.description),
        },
        {
          id: 'information',
          label: t('adminClients.drawer.information', 'Información'),
          value: drawerText(profile?.information),
        },
      ],
    },
    {
      id: 'account',
      title: t('adminClients.drawer.account', 'Cuenta'),
      fields: [
        { id: 'role', label: t('adminClients.drawer.role', 'Rol'), value: drawerText(profile?.role) },
        {
          id: 'contacted',
          label: t('adminClients.table.contacted', 'Contactado'),
          value: formatYesNo(profile?.contacted, translate),
        },
        {
          id: 'createdAt',
          label: t('adminClients.drawer.createdAt', 'Alta'),
          value: formatDrawerDateTime(profile?.createdAt),
        },
        {
          id: 'signupSource',
          label: t('adminClients.drawer.signupSource', 'Origen'),
          value: formatSignupSourceLabel(profile?.signupSource, translate),
        },
        {
          id: 'google',
          label: t('adminClients.drawer.googleAccount', 'Cuenta Google'),
          value:
            profile?.hasGoogleAccount == null && !profile?.googleUserId
              ? ''
              : profile?.hasGoogleAccount || profile?.googleUserId
                ? drawerText(profile.googleUserId) || formatYesNo(true, translate)
                : formatYesNo(false, translate),
        },
        {
          id: 'apple',
          label: t('adminClients.drawer.appleAccount', 'Cuenta Apple'),
          value:
            profile?.hasAppleAccount == null && !profile?.appleUserId
              ? ''
              : profile?.hasAppleAccount || profile?.appleUserId
                ? drawerText(profile.appleUserId) || formatYesNo(true, translate)
                : formatYesNo(false, translate),
        },
        ...(profile?.deletedAt
          ? [
              {
                id: 'deletedAt',
                label: t('adminClients.drawer.deletedAt', 'Baja'),
                value: formatDrawerDateTime(profile.deletedAt),
              },
            ]
          : []),
      ],
    },
    {
      id: 'social',
      title: t('adminClients.drawer.social', 'Redes'),
      fields: [
        { id: 'instagram', label: 'Instagram', value: drawerText(profile?.igUrl || profile?.instagram) },
        { id: 'facebook', label: 'Facebook', value: drawerText(profile?.fbUrl || profile?.facebook) },
        { id: 'youtube', label: 'YouTube', value: drawerText(profile?.ytUrl || profile?.youtube) },
        { id: 'twitter', label: 'Twitter', value: drawerText(profile?.twUrl || profile?.twitter) },
      ],
    },
  ];
}
