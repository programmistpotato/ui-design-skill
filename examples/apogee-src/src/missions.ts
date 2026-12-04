export type MissionId = 'moon' | 'mars' | 'europa'

interface Phase {
  label: string
  description: string
}

interface Mission {
  name: string
  kind: string
  image: string
  imageText: string
  description: string
  distance: string
  duration: string
  arrival: string
  phases: readonly [Phase, Phase, Phase]
}

const media = `${import.meta.env.BASE_URL}media/`

export const missions: Record<MissionId, Mission> = {
  moon: {
    name: 'Луна',
    kind: 'Спутник Земли',
    image: `${media}moon.webp`,
    imageText: 'Светлая сторона Луны с кратерами на фоне звёзд',
    description: 'Самый короткий маршрут в атласе. После выхода на орбиту Луны аппарат спускается к поверхности.',
    distance: '384 тыс. км',
    duration: '3 дня',
    arrival: 'Посадка',
    phases: [
      { label: 'Старт', description: 'Аппарат выходит на орбиту Земли. Перед разгоном команда проверяет связь и навигацию.' },
      { label: 'Перелёт', description: 'Двигатель переводит аппарат на траекторию к Луне. В пути небольшие коррекции уточняют точку прибытия.' },
      { label: 'Посадка', description: 'Аппарат тормозит, выходит на лунную орбиту и начинает спуск над выбранным участком.' },
    ],
  },
  mars: {
    name: 'Марс',
    kind: 'Четвёртая планета',
    image: `${media}mars.webp`,
    imageText: 'Красно-охристый диск Марса в космосе',
    description: 'Межпланетный перелёт к миру с тонкой атмосферой. На последнем этапе аппарат погасит скорость и приземлится.',
    distance: '225 млн км',
    duration: '7 месяцев',
    arrival: 'Посадка',
    phases: [
      { label: 'Старт', description: 'Запуск подстраивают под положение Земли и Марса, чтобы аппарат встретил планету по пути вокруг Солнца.' },
      { label: 'Перелёт', description: 'Месяцы в пути уходят на проверку систем и небольшие коррекции траектории.' },
      { label: 'Посадка', description: 'Тепловой экран защищает аппарат при входе в атмосферу. После торможения посадочная система опускает его на поверхность.' },
    ],
  },
  europa: {
    name: 'Европа',
    kind: 'Спутник Юпитера',
    image: `${media}europa.webp`,
    imageText: 'Серебристая ледяная поверхность Европы с тёмными трещинами',
    description: 'Дальний маршрут к ледяному спутнику Юпитера. Аппарат снимет поверхность во время пролёта рядом с Европой.',
    distance: '628 млн км',
    duration: '6 лет',
    arrival: 'Пролёт',
    phases: [
      { label: 'Старт', description: 'Аппарат покидает окрестности Земли. Маршрут закладывает время на гравитационные манёвры.' },
      { label: 'Перелёт', description: 'Аппарат летит к Юпитеру и готовит камеры и приборы к наблюдениям.' },
      { label: 'Пролёт', description: 'Во время сближения камеры снимают трещины во льду. Затем аппарат передаёт результаты на Землю.' },
    ],
  },
}

export const missionIds: readonly MissionId[] = ['moon', 'mars', 'europa']
